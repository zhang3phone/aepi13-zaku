import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import crypto from 'node:crypto';
import {fail} from './ai-ledger.mjs';
const execute=promisify(execFile);
export async function videoFrames(file,sourceSha,run=execute){
 if(!file.startsWith('/')||! /^[a-f0-9]{64}$/.test(sourceSha))fail('抽帧必须使用已验证本地原件');let duration;
 try{const probe=await run('ffprobe',['-v','error','-show_entries','format=duration','-of','json',file],{timeout:30000,maxBuffer:100000});duration=Number(JSON.parse(probe.stdout).format.duration);}catch{fail('视频抽帧工具不可用或文件不能解析；未向模型冒充已观看',409);}
 if(!Number.isFinite(duration)||duration<=0||duration>1800)fail('视频时长未知或超过30分钟，未自动截断分析',409);
 const times=[...new Set([Math.min(.1,duration/2),duration/2,Math.max(0,duration-.1)].map(x=>Number(x.toFixed(3))))],out=[];
 for(const seconds of times){let bytes;try{const r=await run('ffmpeg',['-nostdin','-v','error','-ss',String(seconds),'-i',file,'-frames:v','1','-vf','scale=640:-2','-f','image2pipe','-vcodec','mjpeg','pipe:1'],{encoding:'buffer',timeout:30000,maxBuffer:3*1024*1024});bytes=Buffer.from(r.stdout);}catch{fail('视频抽帧未完成；未用其他图片替代',409);}if(bytes.length<4||bytes[0]!==255||bytes[1]!==216)fail('视频抽帧未返回JPEG',409);out.push({sourceSha,timestampSeconds:seconds,sha:crypto.createHash('sha256').update(bytes).digest('hex'),mime:'image/jpeg',size:bytes.length,base64:bytes.toString('base64'),notice:'仅此时点抽帧，未观看完整视频；不据此核实历史原视频ID'});}
 return out;
}
