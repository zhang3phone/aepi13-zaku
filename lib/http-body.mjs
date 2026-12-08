import {StringDecoder} from 'node:string_decoder';
const MAX_BODY_CHARS=65536;
// Decode a continuous UTF-8 stream: transport chunks may split any code point.
// Retain the existing 65,536 UTF-16 code-unit limit and public error messages.
export async function readJsonBody(req,{maxChars=MAX_BODY_CHARS}={}){
 const decoder=new StringDecoder('utf8');let data='';
 for await(const chunk of req){data+=decoder.write(chunk);if(data.length>maxChars)throw Object.assign(new Error('请求过大'),{status:413});}
 data+=decoder.end();if(data.length>maxChars)throw Object.assign(new Error('请求过大'),{status:413});
 try{return JSON.parse(data||'{}');}catch{throw Object.assign(new Error('JSON 格式无效'),{status:400});}
}
