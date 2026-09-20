import { socials } from './socials.js'

export const aboutText = `Meu nome é Joel, tenho 20 anos e gosto de iniciativas que envolvem tecnologia, inovação e desenvolvimento de novos projetos.

Atualmente, curso Inteligência Artificial no Instituto de Tecnologia do Piauí (PIT) e, ao mesmo tempo, estou no 4º semestre de Direito, minha segunda grande paixão acadêmica.

Cursar duas graduações em áreas tão diferentes tem sido um grande desafio, mas é justamente isso que torna essa experiência tão fascinante para mim. Quero concluir os dois cursos e continuar explorando como Direito e Tecnologia podem se complementar.

O Direito tem ampliado minha forma de interpretar problemas, argumentos e relações humanas, enquanto a tecnologia que venho aprendendo no PIT tem me dado novas ferramentas para transformar ideias em soluções.

Ao longo dessa trajetória, começo a enxergar com mais clareza o profissional que pretendo me tornar: não alguém que acredita saber de tudo, mas alguém que não se limita diante do novo, que está disposto a aprender, questionar e evoluir constantemente.

Quero ser um profissional que olha para o futuro, busca novas possibilidades e não aceita simplesmente a ideia de que 'aqui sempre foi assim' como justificativa para deixar de inovar.

Também tenho grande interesse em participar de projetos tecnológicos e iniciativas inovadoras, principalmente aquelas em que posso aprender algo novo, enfrentar problemas reais e transformar conhecimento em algo útil.`

export const technology = [
  ['Lógica de Programação', 'Fundamentos para construção de algoritmos, resolução de problemas e desenvolvimento de soluções computacionais.'],
  ['Python', 'Desenvolvimento de aplicações, manipulação de dados, automação e projetos relacionados à Inteligência Artificial.'],
  ['Linguagem C', 'Conhecimentos em programação estruturada, lógica, controle de fluxo, funções e fundamentos de programação.'],
  ['SQL', 'Consultas, manipulação e organização de dados em bancos de dados relacionais.'],
  ['Git / GitHub', 'Versionamento de código, organização de projetos e colaboração durante o desenvolvimento de software.'],
  ['Inteligência Artificial aplicada ao desenvolvimento', 'Uso de IA como ferramenta de apoio à programação, análise de dados, automação, criação de soluções e desenvolvimento de projetos inteligentes.'],
]
export const lawParagraphs = [
  'Tenho especial interesse pela área criminal, buscando aprofundar meus conhecimentos tanto nos conteúdos acadêmicos quanto nos entendimentos jurídicos relacionados à matéria.',
  'Ao longo da graduação, venho estudando conceitos ligados ao Direito Penal, Processo Penal, cadeia de custódia, interpretação jurídica, entendimentos jurisprudenciais e temas relacionados à área criminal e suas áreas afins.',
  'Procuro conciliar o conhecimento teórico adquirido em sala de aula com uma visão prática do Direito, mantendo atualmente média acadêmica de 9,10.',
]
const captions = {
  LinkedIn: 'Perfil profissional, experiências e trajetória acadêmica.',
  GitHub: 'Projetos, códigos e experimentos que venho desenvolvendo.',
  Instagram: 'Um pouco mais sobre mim e meu dia a dia.',
}
export const contacts = ['LinkedIn', 'GitHub', 'Instagram'].map(name => ({ ...socials.find(social => social.name === name), description: captions[name] }))
export const whatsappNumber = '+55 86 9924-8167'
contacts.push({
  name: 'WhatsApp', href: `https://wa.me/${whatsappNumber.replace(/\D/g, '')}`,
  description: 'Contato direto para conversas, projetos e oportunidades.',
  path: 'M20.5 3.5A11.8 11.8 0 0 0 2 17.8L.4 23.6l6-1.6A11.8 11.8 0 0 0 20.5 3.5ZM12 21.1a9.6 9.6 0 0 1-4.9-1.3l-.4-.2-3.5.9.9-3.4-.2-.4A9.7 9.7 0 1 1 12 21.1Zm5.3-7.2c-.3-.1-1.7-.8-2-.9-.2-.1-.4-.1-.6.2l-.9 1.1c-.2.2-.3.2-.6.1-1.6-.8-2.7-1.5-3.8-3.3-.3-.5.3-.4.8-1.4.1-.2.1-.4 0-.6l-.9-2.1c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1.1 2.8 1.2 3c.2.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.5.7.6-.1 1.7-.7 1.9-1.4.2-.7.2-1.3.1-1.4-.1-.2-.4-.3-.7-.4Z',
})
