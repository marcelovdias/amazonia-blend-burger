import React from 'react';
import { AppModal } from '../AppModal';

export const Manual = ({ onClose }: { onClose(): void }) => (
  <AppModal title="Dicas profissionais" icon="fas fa-lightbulb" maxWidth="lg" onClose={onClose}>
    <div className="space-y-4 text-[#2C1E16]">
      {[
        {
          icon: 'fas fa-drumstick-bite',
          title: '1. O blend de carnes',
          items: [
            <><strong>Proporção ideal:</strong> O equilíbrio clássico é de <strong>20% de gordura</strong> para suculência e sabor.</>,
            <><strong>Cortes do dianteiro:</strong> Use <strong>acém, peito e pescoço</strong> — mais sabor e melhor custo.</>,
            <><strong>Evite cortes nobres sozinhos:</strong> Misture cortes para criar complexidade.</>,
          ],
        },
        {
          icon: 'fas fa-cogs',
          title: '2. Moagem e textura',
          items: [
            <><strong>Moagem dupla:</strong> Moa carne e gordura juntas <strong>duas vezes</strong> para distribuição uniforme.</>,
            <><strong>Disco médio:</strong> Evite moer fino demais para não compactar o disco.</>,
            <><strong>Carne gelada:</strong> Mantenha próxima de 0°C para não emulsionar a gordura.</>,
          ],
        },
        {
          icon: 'fas fa-hand-holding',
          title: '3. Moldagem e peso',
          items: [
            <><strong>Peso padrão:</strong> <strong>160g a 180g</strong> para altos; <strong>60g a 90g</strong> para smash burgers.</>,
            <><strong>Depressão central:</strong> Em burgers altos, pressione levemente o centro para não estufar.</>,
            <><strong>Sem temperos internos:</strong> Misture apenas carne e gordura.</>,
          ],
        },
        {
          icon: 'fas fa-fire',
          title: '4. O preparo',
          items: [
            <><strong>Chapa bem quente:</strong> Essencial para a <strong>Reação de Maillard</strong>.</>,
            <><strong>Não aperte:</strong> Exceto no smash inicial, apertar expulsa os sucos.</>,
            <><strong>Selagem do pão:</strong> Sele com manteiga para proteger contra umidade.</>,
          ],
        },
        {
          icon: 'fas fa-check-circle',
          title: '5. Finalização',
          items: [
            <><strong>Descanso:</strong> Deixe descansar <strong>30 a 60 segundos</strong> antes de servir.</>,
            <><strong>Ordem:</strong> Queijo sobre a carne na chapa; folhas longe do calor direto.</>,
          ],
        },
        {
          icon: 'fas fa-snowflake',
          title: '6. Temperatura e armazenamento',
          items: [
            <><strong>Equipamentos frios:</strong> Resfrie o moedor e as peças antes de usar.</>,
            <><strong>Congelamento:</strong> Separe por papel manteiga por até 3 meses; descongele na geladeira.</>,
            <><strong>Sal apenas na chapa:</strong> O sal na massa desidrata a carne.</>,
          ],
        },
      ].map(section => (
        <section key={section.title} className="wb-modal-card space-y-2.5">
          <h3 className="text-sm font-bold text-[#2C1E16] flex items-center gap-2">
            <i className={`${section.icon} text-[#D9381E]`} aria-hidden="true" /> {section.title}
          </h3>
          <ul className="space-y-1.5 list-disc pl-5 text-sm text-[#61554c] leading-relaxed">
            {section.items.map((item, idx) => <li key={idx}>{item}</li>)}
          </ul>
        </section>
      ))}
    </div>
  </AppModal>
);

export const HistoryModal = ({ onClose, onOpenCare, onOpenDIY }: { onClose(): void; onOpenCare(): void; onOpenDIY(): void }) => (
  <AppModal
    title="Enciclopédia burger"
    icon="fas fa-book-open"
    maxWidth="lg"
    onClose={onClose}
    footer={
      <>
        <button type="button" onClick={onOpenCare} className="wb-secondary">
          <i className="fas fa-shield-heart" aria-hidden="true" /> Segurança
        </button>
        <button type="button" onClick={onOpenDIY} className="wb-secondary">
          <i className="fas fa-tools" aria-hidden="true" /> Equipamentos
        </button>
      </>
    }
  >
    <div className="space-y-6 text-[#2C1E16]">
      <section className="space-y-2.5">
        <h3 className="text-base font-bold flex items-center gap-2">
          <i className="fas fa-globe-americas text-[#D9381E]" aria-hidden="true" /> A jornada mundial
        </h3>
        <div className="space-y-2 text-sm leading-relaxed text-[#61554c]">
          <p>
            Tudo começou com técnicas de carne picada na Ásia Central que chegaram ao porto de <strong>Hamburgo, na Alemanha</strong>, evoluindo para o &ldquo;Hamburg Steak&rdquo;.
          </p>
          <p>
            No século XIX, imigrantes levaram a receita aos EUA. Marcos como a <strong>Louis&apos; Lunch (1900)</strong> e a <strong>Feira Mundial de St. Louis (1904)</strong> consolidaram o formato entre duas fatias de pão.
          </p>
        </div>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold flex items-center gap-2">
          <i className="fas fa-map-marker-alt text-[#D9381E]" aria-hidden="true" /> O hambúrguer no Brasil
        </h3>
        <p className="text-sm leading-relaxed text-[#61554c]">
          Chegou ao Brasil em <strong>1952</strong> com o primeiro <strong>Bob&apos;s</strong> em Copacabana (RJ), fundado por Robert Falkenburg. Depois de se popularizar nas lanchonetes de bairro, hoje vive a fase artesanal focada na qualidade do blend e da moagem.
        </p>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold flex items-center gap-2">
          <i className="fas fa-fire text-[#D9381E]" aria-hidden="true" /> Métodos de preparo e tempos
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { name: 'Churrasqueira', time: '8–12 min', text: 'Gordura 20–25%. Braseiro forte, 4–5 min de cada lado para ponto médio. Descanso de 2 min.' },
            { name: 'Chapa / Smash', time: '3–6 min', text: 'Gordura 15–25%. Chapa bem quente. Para smash, pressione por 10s.' },
            { name: 'Air Fryer', time: '10–15 min', text: 'Gordura 15%. Pré-aqueça a 200°C. 6 min de um lado, vire e deixe mais 4–6 min.' },
            { name: 'Forno', time: '15–20 min', text: 'Gordura 18%. 220°C em grade suspensa. Use termômetro: 55°C interno para ponto.' },
          ].map(method => (
            <div key={method.name} className="wb-modal-card space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#2C1E16]">{method.name}</h4>
                <span className="wb-origin">{method.time}</span>
              </div>
              <p className="text-sm text-[#61554c] leading-relaxed">{method.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold flex items-center gap-2">
          <i className="fas fa-trophy text-[#D9381E]" aria-hidden="true" /> Referências do Brasil
        </h3>
        <div className="space-y-2.5">
          {[
            { name: 'Madero (PR/SP)', text: 'Blend característico com fraldinha na composição, sabor intenso e suculência.' },
            { name: 'Z Deli Style (SP)', text: 'Inspirado nas delicatessens de Nova York, clássico com 25% de gordura (acém e peito).' },
            { name: 'The Debetti Dry Aged (SP)', text: 'Carnes maturadas a seco, blend com 20% de gordura e sabor amanteigado.' },
            { name: 'TT Burger Style (RJ)', text: 'Técnica francesa com ingredientes brasileiros e foco na qualidade dos cortes.' },
          ].map(house => (
            <div key={house.name} className="wb-modal-card">
              <h4 className="text-sm font-bold text-[#2C1E16]">{house.name}</h4>
              <p className="text-sm text-[#61554c] mt-1 leading-relaxed">{house.text}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  </AppModal>
);

export const CareModal = ({ onClose, onBack }: { onClose(): void; onBack(): void }) => (
  <AppModal
    title="Atenção sanitária"
    icon="fas fa-exclamation-triangle"
    tone="danger"
    maxWidth="md"
    onClose={onClose}
    onBack={onBack}
    footer={
      <button type="button" onClick={onBack} className="wb-secondary">
        <i className="fas fa-arrow-left" aria-hidden="true" /> Voltar para enciclopédia
      </button>
    }
  >
    <div className="space-y-4">
      <p className="wb-modal-card wb-modal-card--danger text-sm font-medium leading-relaxed">
        Zona de perigo: entre 5°C e 60°C as bactérias se multiplicam rapidamente. Mantenha a carne sempre refrigerada.
      </p>
      <ul className="space-y-3 text-sm text-[#2C1E16] leading-relaxed">
        <li className="flex gap-2.5 items-start"><i className="fas fa-check text-[#b91c1c] mt-1" aria-hidden="true" /> Lave as mãos e utensílios antes e após manipular carne crua.</li>
        <li className="flex gap-2.5 items-start"><i className="fas fa-check text-[#b91c1c] mt-1" aria-hidden="true" /> Não utilize a mesma tábua para carne e vegetais (contaminação cruzada).</li>
        <li className="flex gap-2.5 items-start"><i className="fas fa-check text-[#b91c1c] mt-1" aria-hidden="true" /> Hambúrgueres de procedência desconhecida devem ser bem passados (71°C interno).</li>
      </ul>
    </div>
  </AppModal>
);

export const DIYModal = ({ onClose, onBack }: { onClose(): void; onBack(): void }) => (
  <AppModal
    title="Equipamentos DIY"
    icon="fas fa-tools"
    tone="neutral"
    maxWidth="md"
    onClose={onClose}
    onBack={onBack}
    footer={
      <button type="button" onClick={onBack} className="wb-secondary">
        <i className="fas fa-arrow-left" aria-hidden="true" /> Voltar para enciclopédia
      </button>
    }
  >
    <div className="space-y-3">
      {[
        { icon: 'fas fa-cog', title: 'Moedor improvisado', text: 'Use o processador em pulsos curtos com a carne quase congelada para não virar pasta.' },
        { icon: 'fas fa-circle', title: 'Aro de moldar', text: 'Use uma tampa de pote de conserva ou um aro limpo e atóxico.' },
        { icon: 'fas fa-compress-arrows-alt', title: 'Prensa smash', text: 'Uma espátula rígida e um peso (como outra panela de fundo reto) funcionam bem.' },
      ].map(item => (
        <div key={item.title} className="wb-modal-card flex gap-3 items-start">
          <i className={`${item.icon} text-[#77523c] text-base mt-1`} aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold text-[#2C1E16]">{item.title}</h3>
            <p className="text-sm text-[#61554c] mt-0.5 leading-relaxed">{item.text}</p>
          </div>
        </div>
      ))}
    </div>
  </AppModal>
);

export const RecipesModal = ({ onClose }: { onClose(): void }) => (
  <AppModal title="Receitas profissionais" icon="fas fa-utensils" maxWidth="lg" onClose={onClose}>
    <div className="space-y-6">
      <section className="space-y-3">
        <h3 className="text-base font-bold text-[#2C1E16] flex items-center gap-2">
          <i className="fas fa-egg text-[#D9381E]" aria-hidden="true" /> Maioneses
        </h3>
        <div className="space-y-3">
          {[
            { tag: 'Base', title: 'Maionese clássica', text: 'No liquidificador: 1 ovo inteiro, 1 colher de chá de mostarda, suco de meio limão e sal. Bata e adicione óleo em fio fino até dar ponto firme. Dica: óleo de girassol gelado estabiliza melhor.' },
            { tag: 'Defumada', title: 'Maionese de bacon', text: 'Frite 100g de bacon em cubos até dourar. Coe a gordura e deixe esfriar. Bata 1 ovo, alho (opcional), mostarda e sal, emulsionando com a gordura do bacon fria e óleo complementar. Misture o bacon crocante.' },
            { tag: 'Fresca', title: 'Maionese verde de ervas', text: 'Na base clássica, adicione salsinha, cebolinha, 1 dente de alho pequeno e manjericão fresco. Para mais cremosidade, acrescente 1 colher de cream cheese.' },
            { tag: 'Leve', title: 'Maionese de leite e iogurte natural', text: 'Bata 100ml de leite, 1 colher de chá de mostarda, alho, 1 colher de chá de mel, suco de 1 limão e sal. Adicione óleo em fio fino até firmar, depois incorpore 1 copo de iogurte natural.' },
          ].map(item => (
            <div key={item.title} className="wb-modal-card space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-[#2C1E16]">{item.title}</h4>
                <span className="wb-origin">{item.tag}</span>
              </div>
              <p className="text-sm text-[#61554c] leading-relaxed">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-[#2C1E16] flex items-center gap-2">
          <i className="fas fa-seedling text-[#D9381E]" aria-hidden="true" /> Acompanhamentos
        </h3>
        <div className="wb-modal-card space-y-1.5">
          <h4 className="text-sm font-bold text-[#2C1E16]">Cebola caramelizada</h4>
          <p className="text-sm text-[#61554c] leading-relaxed">
            Fatie 3 cebolas grandes. Em fogo baixo, derreta manteiga e cozinhe as cebolas com uma pitada de sal por 30–40 min mexendo sempre. Finalize com um toque de shoyu ou vinagre balsâmico.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-base font-bold text-[#2C1E16] flex items-center gap-2">
          <i className="fas fa-pepper-hot text-[#D9381E]" aria-hidden="true" /> Molhos rápidos
        </h3>
        <ul className="wb-modal-card space-y-2 list-disc pl-5 text-sm text-[#61554c] leading-relaxed">
          <li><strong className="text-[#2C1E16]">BBQ caseiro:</strong> Ketchup, melaço, mostarda, vinagre e especiarias.</li>
          <li><strong className="text-[#2C1E16]">Special sauce:</strong> Maionese, ketchup, relish, vinagre e açúcar.</li>
          <li><strong className="text-[#2C1E16]">Chipotle mayo:</strong> Maionese com chipotle em conserva batido.</li>
          <li><strong className="text-[#2C1E16]">Mostarda e mel:</strong> Mostarda dijon, mel e azeite.</li>
        </ul>
      </section>
    </div>
  </AppModal>
);
