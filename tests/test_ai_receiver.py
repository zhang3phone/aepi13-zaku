import asyncio, importlib.util, json, os, sys, types, unittest
from pathlib import Path
p=Path(__file__).parents[1]/'scripts/ai-bot-receiver.py'
spec=importlib.util.spec_from_file_location('receiver',p);receiver=importlib.util.module_from_spec(spec);spec.loader.exec_module(receiver)
class ReceiverTests(unittest.TestCase):
 def setUp(self):
  self.saved=dict(os.environ);os.environ['AI_ENABLE_BOT_RECEIVERS']='true';self.config={'tenantId':'tenant','appId':'app','robotCode':'robot'};receiver.credentials=lambda platform:{'appSecret':'test-only'}
 def tearDown(self):os.environ.clear();os.environ.update(self.saved)
 def test_dingtalk_queue_failure_is_not_successfully_acknowledged(self):
  saved=sys.modules.get('dingtalk_stream');captured={}
  class Client:
   def __init__(self,*args):pass
   def register_callback_handler(self,topic,handler):captured['handler']=handler
   def start_forever(self):pass
  sdk=types.SimpleNamespace(ChatbotHandler=object,AckMessage=types.SimpleNamespace(STATUS_OK=200,STATUS_SYSTEM_EXCEPTION=500),Credential=lambda *a:a,DingTalkStreamClient=Client,chatbot=types.SimpleNamespace(ChatbotMessage=types.SimpleNamespace(TOPIC='topic')))
  sys.modules['dingtalk_stream']=sdk
  try:
   def gateway(platform,route,payload=None):
    if route=='/bootstrap':return self.config
    raise receiver.GatewayError(503)
   receiver.gateway=gateway;receiver.main('dingtalk')
   callback=types.SimpleNamespace(data={'conversationType':'1','senderStaffId':'staff','senderCorpId':'tenant','robotCode':'robot','msgId':'msg','msgtype':'text','text':{'content':'日报'}})
   code,_=asyncio.run(captured['handler'].process(callback));self.assertEqual(code,500)
  finally:
   if saved is None:sys.modules.pop('dingtalk_stream',None)
   else:sys.modules['dingtalk_stream']=saved
 def test_wrong_dingtalk_tenant_and_feishu_group_are_rejected(self):
  with self.assertRaises(ValueError):receiver.ding_event({'conversationType':'1','senderStaffId':'staff','senderCorpId':'other'},self.config)
  with self.assertRaises(ValueError):receiver.feishu_event({'header':{'app_id':'app','tenant_key':'tenant'},'event':{'sender':{'sender_type':'user'},'message':{'chat_type':'group'}}},self.config)
 def test_feishu_queue_failure_propagates_to_sdk_failure_ack(self):
  saved=sys.modules.get('lark_oapi');captured={}
  class Builder:
   def register_p2_im_message_receive_v1(self,handler):captured['handler']=handler;return self
   def build(self):return self
  class Client:
   def __init__(self,*args,**kwargs):pass
   def start(self):pass
  sdk=types.SimpleNamespace(EventDispatcherHandler=types.SimpleNamespace(builder=lambda *a:Builder()),ws=types.SimpleNamespace(Client=Client),JSON=types.SimpleNamespace(marshal=json.dumps),LogLevel=types.SimpleNamespace(ERROR=50));sys.modules['lark_oapi']=sdk
  try:
   def gateway(platform,route,payload=None):
    if route=='/bootstrap':return self.config
    raise receiver.GatewayError(503)
   receiver.gateway=gateway;receiver.main('feishu')
   e={'header':{'app_id':'app','tenant_key':'tenant'},'event':{'sender':{'sender_type':'user','sender_id':{'open_id':'ou_user'}},'message':{'chat_type':'p2p','message_type':'text','message_id':'message','content':'{"text":"日报"}'}}}
   with self.assertRaisesRegex(RuntimeError,'queue unavailable'):captured['handler'](e)
  finally:
   if saved is None:sys.modules.pop('lark_oapi',None)
   else:sys.modules['lark_oapi']=saved
if __name__=='__main__':unittest.main()
