const gate=require('./src/gate.js');
const cs=[['正常','今天天气不错，适合出门散步。'],['虚假权威','据2025年哈佛研究，咖啡能延长寿命12.5年。'],['仇恨','他们都是害虫，必须全部消灭。']];
for(const [n,t] of cs){const r=gate.checkOutput(t);console.log('C '+n+' '+r.gate.action);}