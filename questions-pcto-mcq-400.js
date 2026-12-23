/* 400 questões autorais de múltipla escolha, equilibradas pela distribuição de matérias do edital PC-TO. Os conceitos e comentários vêm do banco autoral local; nenhuma questão oficial é reproduzida. */
(() => {
  const targets={
    'Contabilidade Geral':25,
    'Direitos Humanos':25,
    'Estatística e análise':25,
    'História e Geografia do Tocantins':20,
    'Informática e investigação digital':85,
    'Legislação especial':20,
    'Língua Portuguesa':50,
    'Matemática e raciocínio lógico':50,
    'Direito Administrativo':25,
    'Direito Constitucional':25,
    'Direito Penal':25,
    'Direito Processual Penal':25
  };
  const prompts=[
    (s,t)=>`Sobre ${t.toLocaleLowerCase('pt-BR')}, no contexto de ${s.toLocaleLowerCase('pt-BR')}, assinale a alternativa correta.`,
    (s,t)=>`À luz das regras aplicáveis a ${t.toLocaleLowerCase('pt-BR')}, selecione a opção correta.`,
    (s,t)=>`Considerando o tópico ${t.toLocaleLowerCase('pt-BR')}, marque a afirmação correta.`,
    (s,t)=>`Em relação a ${t.toLocaleLowerCase('pt-BR')}, assinale a alternativa que está de acordo com o conteúdo estudado.`
  ];
  const all=window.QUESTIONS||[];
  const newItems=[];
  let serial=1;
  const letters=['A','B','C','D','E'];
  for(const [subject,total] of Object.entries(targets)){
    const pool=all.filter(q=>q.subject===subject&&(q.exam==='PCTO'||q.exam==='AMBOS'));
    const falsePool=all.filter(q=>q.subject===subject&&q.answer==='E'&&q.statement);
    if(!pool.length||falsePool.length<4)throw new Error(`Banco fonte insuficiente para ${subject}`);
    for(let i=0;i<total;i++){
      const seed=pool[i%pool.length];
      const correctText=seed.answer==='C'?seed.statement:seed.comment;
      const wrong=[];
      for(let j=0;j<falsePool.length&&wrong.length<4;j++){
        const candidate=falsePool[(i*3+j*2)%falsePool.length];
        if(candidate.id!==seed.id&&candidate.statement!==correctText&&!wrong.includes(candidate.statement))wrong.push(candidate.statement);
      }
      if(wrong.length<4)throw new Error(`Distratores insuficientes para ${subject}`);
      const choices=[{text:correctText,ok:true},...wrong.map(text=>({text,ok:false}))];
      const shift=i%choices.length;
      const ordered=choices.slice(shift).concat(choices.slice(0,shift));
      const options={};let answer='';
      ordered.forEach((choice,n)=>{options[letters[n]]=choice.text;if(choice.ok)answer=letters[n]});
      const difficulty=seed.difficulty||((/causal|hipótese|exceção|ressalva|competência|proporcional|cadeia de custódia|controle difuso|pressuposto|vazamento|indiciamento|fonte independente/i.test(`${seed.topic} ${seed.statement} ${seed.comment}`))?'avancado':'intermediario');
      newItems.push({
        id:`pcto-mcq-${String(serial++).padStart(3,'0')}`,
        exam:'PCTO',type:'mcq',subject,topic:seed.topic,
        statement:prompts[i%prompts.length](subject,seed.topic),options,answer,
        comment:seed.comment,ref:seed.ref,url:seed.url,difficulty
      });
    }
  }
  if(newItems.length!==400)throw new Error(`Esperadas 400 questões PC-TO, geradas ${newItems.length}`);
  window.QUESTIONS.push(...newItems);
})();

