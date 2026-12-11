import { useMemo, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { BarberScene } from '../src/scene/BarberScene';
import { makeCustomer, Customer } from '../src/game/customers';

const tools = [
  { id: 'clipper', label: 'ماشین', icon: '▰' },
  { id: 'scissors', label: 'قیچی', icon: '✂' },
  { id: 'comb', label: 'شانه', icon: '≋' },
  { id: 'dryer', label: 'سشوار', icon: '◉' },
] as const;
type Tool = typeof tools[number]['id'];

export default function Home() {
  const [customer, setCustomer] = useState<Customer>(() => makeCustomer());
  const [tool, setTool] = useState<Tool>('clipper');
  const [guard, setGuard] = useState(2);
  const [style, setStyle] = useState('فید');
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [cutPercent, setCutPercent] = useState(0);
  const [stylePercent, setStylePercent] = useState(0);
  const [power, setPower] = useState(5);

  const request = useMemo(() => customer.request, [customer]);
  function nextCustomer() {
    setCustomer(makeCustomer());
    setCutPercent(0); setStylePercent(0); setFinished(false);
  }
  function finish() {
    if (finished) return;
    const earned = Math.max(0, Math.min(100, Math.round(100 - Math.abs(cutPercent - 35) * 1.1 + stylePercent * .15)));
    setScore(s => s + earned);
    setFinished(true);
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={s.page} showsVerticalScrollIndicator={false}>
        <View style={s.header}>
          <View><Text style={s.brand}>💈 سلمونی</Text><Text style={s.sub}>استودیوی آرایشگری سه‌بعدی</Text></View>
          <View style={s.score}><Text style={s.sub}>امتیاز</Text><Text style={s.scoreNum}>{score.toLocaleString('fa-IR')}</Text></View>
        </View>

        <View style={s.customerCard}>
          <View style={{ flex: 1 }}>
            <Text style={s.customerName}>{customer.name}</Text>
            <Text style={s.sub}>درخواست: {request}</Text>
            <Text style={s.sub}>نوع مو: {customer.hairType}</Text>
          </View>
          <Pressable onPress={nextCustomer} style={s.next}><Text style={s.nextText}>مشتری بعدی ←</Text></Pressable>
        </View>

        <View style={s.sceneCard}>
          <View style={s.sectionHead}><Text style={s.sectionTitle}>صندلی آرایشگری</Text><Text style={s.live}>● سه‌بعدی</Text></View>
          <BarberScene
            customer={customer}
            tool={tool}
            guard={guard}
            power={power}
            onProgress={(cut, styled) => { if (!finished) { setCutPercent(cut); setStylePercent(styled); } }}
          />
          <Text style={s.hint}>با یک انگشت دوربین را بچرخان؛ با دو انگشت زوم کن. برای اصلاح، روی موها بکش.</Text>
        </View>

        <View style={s.card}>
          <Text style={s.sectionTitle}>ابزارها</Text>
          <View style={s.row}>
            {tools.map(t => <Pressable key={t.id} onPress={() => setTool(t.id)} style={[s.tool, tool === t.id && s.selected]}>
              <Text style={s.toolIcon}>{t.icon}</Text><Text style={s.toolLabel}>{t.label}</Text>
            </Pressable>)}
          </View>
          <Text style={s.label}>شماره شانه ماشین</Text>
          <View style={s.row}>
            {[0,1,2,3,4].map(n => <Pressable key={n} onPress={() => setGuard(n)} style={[s.guard, guard === n && s.selected]}><Text style={s.guardText}>{n.toLocaleString('fa-IR')}</Text></Pressable>)}
          </View>
          <Text style={s.label}>قدرت ابزار: {power.toLocaleString('fa-IR')}</Text>
          <View style={s.row}>
            {[1,3,5,7,10].map(n => <Pressable key={n} onPress={() => setPower(n)} style={[s.guard, power === n && s.selected]}><Text style={s.guardText}>{n}</Text></Pressable>)}
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.sectionTitle}>سبک پیشنهادی</Text>
          <View style={s.rowWrap}>
            {['فید','تیپر','کراپ','کلاسیک','اسپرت','آزاد'].map(x => <Pressable key={x} onPress={() => setStyle(x)} style={[s.styleChip, style === x && s.selected]}><Text style={s.toolLabel}>{x}</Text></Pressable>)}
          </View>
          <Progress label="میزان کوتاهی" value={cutPercent} />
          <Progress label="حالت‌دهی" value={stylePercent} />
          <Pressable onPress={finish} disabled={finished} style={[s.finish, finished && { opacity: .55 }]}><Text style={s.finishText}>{finished ? 'نتیجه ثبت شد ✓' : '⭐ پایان اصلاح و ارزیابی'}</Text></Pressable>
        </View>
        <Text style={s.footer}>نسخه اولیه موبایل • مشتری‌سازی تصادفی • کنترل لمسی</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function Progress({ label, value }: { label: string; value: number }) {
  return <View style={{ marginTop: 13 }}>
    <View style={s.progressHead}><Text style={s.label}>{label}</Text><Text style={s.label}>{Math.round(value).toLocaleString('fa-IR')}٪</Text></View>
    <View style={s.track}><View style={[s.fill, { width: `${Math.max(0, Math.min(100, value))}%` }]} /></View>
  </View>;
}

const s = StyleSheet.create({
  safe:{flex:1,backgroundColor:'#111318'}, page:{padding:16,paddingBottom:34,gap:13},
  header:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  brand:{color:'#f4eee5',fontSize:27,fontWeight:'900'},sub:{color:'#9da3ad',fontSize:12,marginTop:4},
  score:{backgroundColor:'#222630',borderRadius:13,padding:10,minWidth:76,alignItems:'center'},
  scoreNum:{color:'#e4b66c',fontWeight:'900',fontSize:21},
  customerCard:{backgroundColor:'#20242d',borderRadius:15,padding:14,flexDirection:'row',alignItems:'center',gap:10},
  customerName:{color:'#fff',fontSize:18,fontWeight:'800'},next:{backgroundColor:'#343b48',padding:11,borderRadius:10},nextText:{color:'#fff',fontSize:12,fontWeight:'700'},
  sceneCard:{backgroundColor:'#20242d',borderRadius:16,padding:10,gap:9},
  sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',paddingHorizontal:3},
  sectionTitle:{color:'#f4eee5',fontWeight:'800',fontSize:16},live:{color:'#82c99a',fontSize:11},
  hint:{color:'#a6acb6',fontSize:11,lineHeight:18},
  card:{backgroundColor:'#20242d',borderRadius:15,padding:14,gap:12},
  row:{flexDirection:'row',gap:8,justifyContent:'space-between'},
  rowWrap:{flexDirection:'row',flexWrap:'wrap',gap:8},
  tool:{flex:1,alignItems:'center',backgroundColor:'#292e39',borderRadius:11,paddingVertical:12,borderWidth:1,borderColor:'#414754'},
  selected:{backgroundColor:'#4b3b29',borderColor:'#d6a65e'},
  toolIcon:{fontSize:22,color:'#f2d5a5'},toolLabel:{fontSize:12,color:'#f1eee8',fontWeight:'700'},
  label:{color:'#c4c8d0',fontSize:12,marginTop:4},
  guard:{flex:1,alignItems:'center',padding:10,borderRadius:9,backgroundColor:'#292e39',borderWidth:1,borderColor:'#414754'},
  guardText:{color:'#fff',fontWeight:'800'},
  styleChip:{paddingHorizontal:14,paddingVertical:10,borderRadius:10,backgroundColor:'#292e39',borderWidth:1,borderColor:'#414754'},
  progressHead:{flexDirection:'row',justifyContent:'space-between'},track:{height:7,backgroundColor:'#3b414d',borderRadius:10,overflow:'hidden',marginTop:6},
  fill:{height:7,backgroundColor:'#d9a85d',borderRadius:10},
  finish:{backgroundColor:'#bd8c4a',padding:15,borderRadius:12,alignItems:'center',marginTop:8},finishText:{color:'#18130c',fontWeight:'900'},
  footer:{color:'#737b88',textAlign:'center',fontSize:11,marginTop:3}
});
