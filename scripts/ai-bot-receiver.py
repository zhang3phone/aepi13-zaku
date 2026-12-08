"""Private bot SDK transports; never forwards group events or credentials to models.

Requires separately installed, pinned official SDKs. This script is not a Codex
bridge: it calls only AEPI13's private Unix gateway, preserving the user's
read-only advertising boundary. Platform credentials are write-only settings.
"""
import asyncio, logging, hashlib, hmac, http.client, json, os, socket, stat, sys, time
from pathlib import Path

class GatewayError(RuntimeError):
    def __init__(self,status):
        super().__init__('private_gateway_rejected')
        self.status=status

class UnixConnection(http.client.HTTPConnection):
    def connect(self):
        self.sock=socket.socket(socket.AF_UNIX,socket.SOCK_STREAM)
        self.sock.settimeout(30)
        self.sock.connect(os.environ['AI_BOT_GATEWAY_SOCKET'])

def credentials(platform):
    p=Path(os.environ['AI_PRIVATE_DIR'])/(platform+'.json')
    s=p.lstat()
    if stat.S_ISLNK(s.st_mode) or s.st_mode & 0o077:
        raise RuntimeError('credential_permissions_invalid')
    data=json.loads(p.read_text())
    if data.get('configurationUncertain'):
        raise RuntimeError('credential_configuration_uncertain')
    return data

def gateway(platform,route,payload=None):
    method='GET' if payload is None else 'POST'
    raw='' if payload is None else json.dumps(payload,ensure_ascii=False,separators=(',',':'))
    stamp=str(int(time.time()*1000))
    proof=hmac.new(credentials(platform)['appSecret'].encode(),(method+'\n'+route+'\n'+stamp+'\n'+raw).encode(),hashlib.sha256).hexdigest()
    c=UnixConnection('localhost')
    try:
        c.request(method,route,body=raw.encode(),headers={'Content-Type':'application/json','X-AEPI-Platform':platform,'X-AEPI-Time':stamp,'X-AEPI-Proof':proof})
        r=c.getresponse();data=json.loads(r.read())
        if r.status!=200:raise GatewayError(r.status)
        return data
    finally:c.close()

def ding_event(data,config):
    # Exact source fields; absent identity safely stops instead of guessing.
    if str(data.get('conversationType'))!='1' or not data.get('senderStaffId') or data.get('senderCorpId')!=config['tenantId'] or data.get('robotCode')!=(config.get('robotCode') or config['appId']):
        raise ValueError('unverified_private_identity')
    if not data.get('msgId') or data.get('msgtype')!='text' or not isinstance(data.get('text',{}).get('content'),str):
        raise ValueError('unsupported_message')
    return {'platform':'dingtalk','tenantId':data['senderCorpId'],'appId':config['appId'],'senderId':data['senderStaffId'],'chatType':'p2p','senderType':'user','messageId':data['msgId'],'text':data['text']['content'].strip()}

def feishu_event(data,config):
    header=data.get('header') or {};event=data.get('event') or {};sender=event.get('sender') or {};message=event.get('message') or {}
    if header.get('app_id')!=config['appId'] or header.get('tenant_key')!=config['tenantId'] or sender.get('sender_type')!='user' or message.get('chat_type')!='p2p' or message.get('message_type')!='text':
        raise ValueError('unverified_private_identity')
    sender_id=(sender.get('sender_id') or {}).get('open_id');text=json.loads(message.get('content','{}')).get('text')
    if not sender_id or not message.get('message_id') or not isinstance(text,str):raise ValueError('missing_message_identity')
    return {'platform':'feishu','tenantId':header['tenant_key'],'appId':header['app_id'],'senderId':sender_id,'chatType':'p2p','senderType':'user','messageId':message['message_id'],'text':text}

def main(platform):
    if os.environ.get('AI_ENABLE_BOT_RECEIVERS')!='true':raise RuntimeError('receiver_disabled')
    logging.getLogger('dingtalk_stream').setLevel(logging.ERROR)
    config=gateway(platform,'/bootstrap');secret=credentials(platform)['appSecret']
    if platform=='dingtalk':
        import dingtalk_stream
        class Handler(dingtalk_stream.ChatbotHandler):
            async def process(self,callback):
                try:
                    event=ding_event(callback.data,config)
                except ValueError:
                    return dingtalk_stream.AckMessage.STATUS_OK,'Filtered unsupported or unverifiable event'
                try:
                    await asyncio.to_thread(gateway,platform,'/event',event)
                except GatewayError as e:
                    if e.status in (400,403,413):
                        return dingtalk_stream.AckMessage.STATUS_OK,'Not authorized or invalid event'
                    return dingtalk_stream.AckMessage.STATUS_SYSTEM_EXCEPTION,'Persistent queue unavailable'
                except Exception:
                    return dingtalk_stream.AckMessage.STATUS_SYSTEM_EXCEPTION,'Persistent queue unavailable'
                return dingtalk_stream.AckMessage.STATUS_OK,'Persisted or deduplicated'
        client=dingtalk_stream.DingTalkStreamClient(dingtalk_stream.Credential(config['appId'],secret))
        client.register_callback_handler(dingtalk_stream.chatbot.ChatbotMessage.TOPIC,Handler())
        client.start_forever()
    else:
        import lark_oapi as lark
        def handle(event):
            try:
                raw=json.loads(lark.JSON.marshal(event))
                parsed=feishu_event(raw,config)
            except ValueError:
                return
            try:
                gateway(platform,'/event',parsed)
            except GatewayError as e:
                if e.status in (400,403,413):
                    return
                raise RuntimeError('AEPI13 persistent queue unavailable') from None
            except Exception:
                raise RuntimeError('AEPI13 persistent queue unavailable') from None
        handler=lark.EventDispatcherHandler.builder('','').register_p2_im_message_receive_v1(handle).build()
        client=lark.ws.Client(config['appId'],secret,event_handler=handler,log_level=lark.LogLevel.ERROR)
        client.start()

if __name__=='__main__':
    if len(sys.argv)!=2 or sys.argv[1] not in ['dingtalk','feishu']:raise SystemExit('expected dingtalk or feishu')
    main(sys.argv[1])
