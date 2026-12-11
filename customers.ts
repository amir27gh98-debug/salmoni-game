export type Customer = {
  id: string; name: string; request: string; hairType: string;
  skin: string; hair: string; eyes: string; beard: boolean; hairLength: number;
};

const names = ['آرین','سام','پارسا','آرش','ماهان','رادین','کیان','بردیا','آرتین','مانی','نیما','دانیال','رایان','سینا','یاسین','امیرعلی'];
const requests = ['فید متوسط و مرتب','تیپر طبیعی','کراپ کوتاه','مدل کلاسیک','فید پایین با بالای بلند','مدل اسپرت','مدل آزاد و نامتقارن'];
const hairTypes = ['صاف و پرپشت','موج‌دار','فر و مجعد','نازک و صاف','پرپشت و زبر'];
const skins = ['#d8a17e','#b97856','#efc09d','#956147','#e2b18c','#c98d6a'];
const hairs = ['#201713','#35231b','#171719','#4a3023','#5b3927','#302a25','#70472e'];
const eyes = ['#34251e','#55452f','#242b2c','#756048'];
export function makeCustomer(): Customer {
  const pick = <T,>(a:T[]) => a[Math.floor(Math.random()*a.length)];
  return {
    id: `${Date.now()}-${Math.random()}`, name: pick(names), request: pick(requests),
    hairType: pick(hairTypes), skin: pick(skins), hair: pick(hairs), eyes: pick(eyes),
    beard: Math.random() > .55, hairLength: .8 + Math.random()*.4
  };
}
