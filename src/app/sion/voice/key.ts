import { createHmac } from 'node:crypto';
/** 声にするのは、紫音が自分で書いた返事だけ。よその文を読ませられないように、返事に印を付ける */
export const sign = (t: string) => createHmac('sha256', process.env.OPENAI_API_KEY || 'none').update(`sion:${t}`).digest('hex').slice(0, 32);
