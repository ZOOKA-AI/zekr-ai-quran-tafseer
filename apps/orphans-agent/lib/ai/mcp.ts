import 'server-only';
import {createMCPClient} from '@ai-sdk/mcp';
import {z} from 'zod';
// Deliberately not exposed to the agent until a specific server + tool + schema is approved.
export type ApprovedReadTool<I,O>={url:string;allowedHost:string;toolName:string;input:z.ZodType<I>;output:z.ZodType<O>};
export async function callApprovedRead<I,O>(config:ApprovedReadTool<I,O>,input:I,serverToken?:string):Promise<O>{
 const url=new URL(config.url);if(url.protocol!=='https:'||url.hostname!==config.allowedHost||url.username||url.password||url.port||url.hash||url.search)throw Error('invalid-mcp');
 const value=config.input.parse(input);
 const client=await createMCPClient({transport:{type:'http',url:url.href,...(serverToken?{headers:{Authorization:'Bearer '+serverToken}}:{})}});
 try{const tools=await client.tools();const tool=tools[config.toolName];if(!tool?.execute)throw Error('tool-not-approved');const result=await tool.execute(value as never,{toolCallId:crypto.randomUUID(),messages:[],abortSignal:AbortSignal.timeout(10000)});return config.output.parse(result);}finally{await client.close();}
}
