// La gramática de la oración: qué clase de palabra es, qué función cumple, cómo se dice la oración y qué se pone delante. Módulo puro.
// En español, los nombres siguen la «Nueva gramática» y el «Glosario de términos gramaticales» de la RAE y la ASALE; en inglés, los corrientes
// en las gramáticas de referencia. Las funciones llevan además su lugar en la gramática formal: núcleo, especificador, complemento, adjunto.
// Qué valores se ofrecen depende de la lengua del poema; en qué idioma se leen, de la lengua de la pantalla.
import { LENGUA } from './idioma.js';

/*
 * Una familia empieza con #. Cada renglón: clave | español | abreviatura | qué es | inglés | abreviatura | qué es | solo en esa lengua.
 * En una familia, el último campo puede decir «parte»: se ofrece cuando lo marcado es más largo que una palabra; o «sin»: ella misma no es un valor.
 */
const TABLAS = {
  clase: `
# s | Sustantivo | s. | nombra | Noun | n. | names
s.prop | Sustantivo propio | s. propio | nombra a uno solo: Lorca, Sevilla | Proper noun | n. prop. | names just one: Emily, Dublin
s.cont | Sustantivo contable | s. cont. | se cuenta: una casa, dos casas | Count noun | n. count | can be counted: one house, two houses
s.nocont | Sustantivo no contable | s. no cont. | se mide y no se cuenta: agua, paciencia | Mass noun | n. mass | measured, not counted: water, patience
s.col | Sustantivo colectivo | s. col. | en singular nombra a muchos: bandada, gente | Collective noun | n. coll. | singular, but names many: flock, family
# a | Adjetivo | adj. | dice algo de un sustantivo | Adjective | adj. | says something about a noun
a.cal | Adjetivo calificativo | adj. calif. | dice cómo es: casa vieja | Descriptive adjective | adj. desc. | says what it is like: old house
a.epi | Epíteto | epít. | nombra un rasgo que la cosa ya tiene: la blanca nieve | Epithet | epith. | names a trait the thing already has: white snow
a.rel | Adjetivo relacional | adj. rel. | dice de qué clase es: luz solar | Classifying adjective | adj. class. | says what kind it is: solar light
a.par | Participio adjetivo | adj. part. | viene de un verbo: puerta cerrada | Participial adjective | adj. part. | comes from a verb: closed door
a.ord | Adjetivo ordinal | adj. ord. | dice el lugar en una serie: primer día | Ordinal adjective | adj. ord. | gives the place in a series: first day
# d | Determinante | det. | dice cuál o cuántos, antes del sustantivo | Determiner | det. | says which or how many, before the noun
d.def | Artículo definido | art. def. | algo que se puede identificar: la casa | Definite article | def. art. | something identifiable: the house
d.ind | Artículo indefinido | art. indef. | algo que aparece por primera vez: una casa | Indefinite article | indef. art. | something new: a house
d.dem | Determinante demostrativo | det. dem. | señala: esta casa, aquella noche | Demonstrative determiner | det. dem. | points: this house, that night
d.pos | Determinante posesivo | det. pos. | dice de quién: mi casa | Possessive determiner | det. poss. | says whose: my house
d.cua | Cuantificador | cuant. | dice cuánto, sin número: muchos, todo, cada | Quantifier | quant. | says how much, without a number: many, all, every
d.num | Numeral | num. | dice el número: tres casas | Numeral | num. | gives the number: three houses
d.int | Determinante interrogativo o exclamativo | det. int. | pregunta o exclama: ¿qué casa?, ¡qué noche! | Interrogative or exclamative determiner | det. int. | asks or exclaims: which house?, what a night!
# p | Pronombre | pron. | ocupa el lugar de un nombre | Pronoun | pron. | stands in for a noun phrase
p.per | Pronombre personal | pron. pers. | las personas del habla: yo, vos, la, les | Personal pronoun | pron. pers. | the persons of speech: I, you, her, them
p.ref | Pronombre reflexivo o recíproco | pron. refl. | vuelve sobre el sujeto: se mira, nos vemos | Reflexive or reciprocal pronoun | pron. refl. | turns back to the subject: herself, each other
p.dem | Pronombre demostrativo | pron. dem. | señala sin nombrar: esto, aquella | Demonstrative pronoun | pron. dem. | points without naming: this, those
p.pos | Pronombre posesivo | pron. pos. | la mía, el tuyo | Possessive pronoun | pron. poss. | mine, yours
p.ind | Pronombre indefinido | pron. indef. | no precisa quién ni qué: alguien, nada | Indefinite pronoun | pron. indef. | does not say who or what: someone, nothing
p.rel | Pronombre relativo | pron. rel. | retoma un nombre y abre una oración: la mujer que canta | Relative pronoun | pron. rel. | picks up a noun and opens a clause: the woman who sings
p.int | Pronombre interrogativo o exclamativo | pron. int. | quién, qué, cuál | Interrogative pronoun | pron. int. | who, what, which
p.exp | Pronombre expletivo | pron. expl. | ocupa el lugar del sujeto y no nombra nada | Dummy pronoun | dummy | fills the subject place and names nothing: it rains, there is | en
# v | Verbo | v. | dice lo que pasa, se hace o es | Verb | v. | says what happens, is done or is
v.tra | Verbo transitivo | v. tr. | pide un complemento directo: cose la casa | Transitive verb | v. tr. | asks for an object: sews the house
v.int | Verbo intransitivo | v. intr. | lo hace alguien y no pide objeto: camina, ríe | Intransitive verb | v. intr. | someone does it, with no object: walks, laughs
v.ina | Verbo inacusativo | v. inac. | le ocurre al sujeto: llega, nace, cae | Unaccusative verb | v. unacc. | it happens to the subject: arrives, falls
v.cop | Verbo copulativo | v. cop. | une el sujeto con lo que se dice de él: ser, estar, parecer | Linking verb | v. link. | joins the subject to what is said of it: be, seem
v.pro | Verbo pronominal | v. prnl. | va siempre con se: arrepentirse | Pronominal verb | v. pron. | always goes with a reflexive in Spanish | es
v.imp | Verbo impersonal | v. impers. | no tiene sujeto: llueve, hay | Impersonal verb | v. impers. | has no real subject: it rains
v.aux | Verbo auxiliar | v. aux. | ayuda a otro: he visto, voy a ver | Auxiliary verb | v. aux. | helps another: have seen, is singing
v.mod | Verbo modal | v. modal | poder o deber, junto a otro verbo: debe llover | Modal verb | v. modal | can, must, may, beside another verb
v.fra | Verbo con partícula | v. part. | verbo y partícula forman uno solo | Phrasal verb | v. phr. | verb and particle make one: give up | en
v.inf | Infinitivo | inf. | el nombre del verbo: cantar | Infinitive | inf. | the bare verb: to sing
v.ger | Gerundio | ger. | la acción en curso: cantando | -ing form | -ing | the action under way: singing
v.par | Participio | part. | la acción cumplida: cantado | Past participle | p. part. | the action completed: sung
# r | Adverbio | adv. | dice cómo, cuándo, dónde, cuánto | Adverb | adv. | says how, when, where, how much
r.lug | Adverbio de lugar | adv. lugar | aquí, lejos, adentro | Adverb of place | adv. place | here, away, inside
r.tie | Adverbio de tiempo | adv. tiempo | hoy, siempre, todavía | Adverb of time | adv. time | today, always, still
r.mod | Adverbio de modo | adv. modo | así, lentamente | Adverb of manner | adv. manner | thus, slowly
r.can | Adverbio de cantidad o grado | adv. grado | muy, más, casi | Adverb of degree | adv. degree | very, more, almost
r.afi | Adverbio de afirmación | adv. afirm. | sí, también, claro | Adverb of affirmation | adv. affirm. | yes, also, indeed
r.neg | Adverbio de negación | adv. neg. | no, nunca, tampoco | Adverb of negation | adv. neg. | not, never, neither
r.dud | Adverbio de duda | adv. duda | quizás, acaso | Adverb of doubt | adv. doubt | perhaps, maybe
r.foc | Adverbio de foco | adv. foco | pone el acento en algo: solo, incluso | Focusing adverb | adv. focus | puts the stress on something: only, even
r.rel | Adverbio relativo | adv. rel. | abre una oración: donde, cuando, como | Relative adverb | adv. rel. | opens a clause: where, when
r.int | Adverbio interrogativo o exclamativo | adv. int. | dónde, cuándo, cómo | Interrogative adverb | adv. int. | where?, when?, how?
r.ora | Adverbio oracional | adv. orac. | opina sobre toda la oración: por suerte, francamente | Sentence adverb | adv. sent. | comments on the whole sentence: luckily, frankly
# e | Preposición | prep. | une y subordina un nombre: de, con, hacia | Preposition | prep. | joins and subordinates a noun: of, with, toward
e.con | Contracción | contr. | preposición y artículo en una palabra: al, del | Contraction | contr. | preposition and article in one word | es
e.par | Partícula | part. | acompaña al verbo y le cambia el sentido | Particle | prt. | goes with the verb and changes it: give up | en
# c | Conjunción coordinante | conj. coord. | une partes del mismo rango | Coordinating conjunction | coord. | joins parts of equal rank
c.cop | Conjunción copulativa | conj. cop. | suma: y, e, ni | Additive conjunction | conj. add. | adds: and, nor
c.dis | Conjunción disyuntiva | conj. disy. | da a elegir: o, u | Disjunctive conjunction | conj. disj. | offers a choice: or
c.adv | Conjunción adversativa | conj. advers. | opone: pero, sino, mas | Adversative conjunction | conj. advers. | opposes: but, yet
c.dit | Conjunción discontinua | conj. disc. | va en dos partes: ya… ya, tanto… como | Correlative conjunction | conj. correl. | comes in two parts: either… or, both… and
# q | Conjunción subordinante | conj. sub. | hace depender una oración de otra | Subordinating conjunction | subord. | makes one clause depend on another
q.com | Conjunción completiva | conj. compl. | abre una oración que hace de nombre: dice que viene, no sé si viene | Complementizer | compl. | opens a clause that works as a noun: says that, asks whether
q.cau | Conjunción causal | conj. caus. | da la causa: porque, pues | Causal conjunction | conj. caus. | gives the cause: because, since
q.fin | Conjunción final | conj. final | da el propósito: para que | Conjunction of purpose | conj. purp. | gives the purpose: so that
q.cnd | Conjunción condicional | conj. cond. | pone una condición: si | Conditional conjunction | conj. cond. | sets a condition: if, unless
q.con | Conjunción concesiva | conj. conc. | admite un obstáculo que no alcanza: aunque | Concessive conjunction | conj. conc. | grants an obstacle that is not enough: although
q.tem | Conjunción temporal | conj. temp. | ubica en el tiempo: mientras | Temporal conjunction | conj. temp. | places in time: while, until
q.cns | Conjunción consecutiva | conj. consec. | la consecuencia de un exceso: tanto que | Conjunction of result | conj. res. | the result of an excess: so much that
q.ila | Conjunción ilativa | conj. ilat. | saca una conclusión: así que, conque | Inferential conjunction | conj. infer. | draws a conclusion: so
q.cmp | Conjunción comparativa | conj. comp. | compara: más que, tan alto como | Comparative conjunction | conj. comp. | compares: than, as
# i | Interjección | interj. | una palabra que ya es un enunciado: ay, oh | Interjection | interj. | a word that is already an utterance: oh, alas
i.imp | Interjección impropia | interj. impr. | viene de otra clase: vamos, cielos | Secondary interjection | interj. sec. | comes from another class: heavens, well
i.ono | Onomatopeya | onomat. | imita un ruido: tic tac | Onomatopoeia | onomat. | imitates a sound: tick tock
# g | Sintagma | sint. | palabras que forman una unidad alrededor de un núcleo | Phrase | phr. | words that form a unit around a head | parte
g.n | Sintagma nominal | SN | su núcleo es un sustantivo: la casa vieja | Noun phrase | NP | its head is a noun: the old house
g.v | Sintagma verbal | SV | su núcleo es un verbo: cose la casa | Verb phrase | VP | its head is a verb: sews the house
g.a | Sintagma adjetival | SAdj | su núcleo es un adjetivo: muy vieja | Adjective phrase | AP | its head is an adjective: very old
g.r | Sintagma adverbial | SAdv | su núcleo es un adverbio: muy lejos | Adverb phrase | AdvP | its head is an adverb: very far
g.p | Sintagma preposicional | SP | lo abre una preposición: a la noche | Prepositional phrase | PP | a preposition opens it: to the night
g.d | Sintagma determinante | SD | en la gramática formal, el nombre visto desde su determinante | Determiner phrase | DP | in formal grammar, the noun seen from its determiner
# o | Oración | O | tiene su propio verbo | Clause | Cl | has its own verb | parte
o.sim | Oración simple | O simple | un solo verbo conjugado | Simple sentence | S | a single finite verb
o.pri | Oración principal | O princ. | de ella depende otra | Main clause | main cl. | another clause depends on it
o.coo | Oración coordinada | O coord. | unida a otra de igual rango con un nexo | Coordinate clause | coord. cl. | joined by a word to another of equal rank
o.yux | Oración yuxtapuesta | O yuxt. | junto a otra, sin nexo | Juxtaposed clause | juxt. cl. | beside another, with no linking word
o.sus | Subordinada sustantiva | sub. sust. | hace de nombre: quiero que vuelvas | Noun clause | noun cl. | works as a noun: I want you to return
o.rel | Subordinada de relativo | sub. rel. | hace de adjetivo: la mujer que canta | Relative clause | rel. cl. | works as an adjective: the woman who sings
o.adv | Subordinada adverbial | sub. adv. | dice cuándo, por qué, con qué condición: cuando amanece | Adverbial clause | adv. cl. | says when, why, on what condition: when day breaks
o.inc | Inciso | inciso | se abre y se cierra dentro de otra | Parenthetical | parenth. | opens and closes inside another
# l | Locución | loc. | varias palabras fijas que valen por una | Fixed phrase | idiom | several fixed words that count as one | parte
l.n | Locución nominal | loc. nom. | vale por un sustantivo: ojo de buey | Nominal idiom | nom. id. | counts as a noun: forget-me-not
l.v | Locución verbal | loc. v. | vale por un verbo: echar de menos | Verbal idiom | v. id. | counts as a verb: take heart
l.r | Locución adverbial | loc. adv. | vale por un adverbio: de pronto, a ciegas | Adverbial idiom | adv. id. | counts as an adverb: all at once
l.p | Locución preposicional | loc. prep. | vale por una preposición: en medio de | Complex preposition | cx. prep. | counts as a preposition: in front of
l.c | Locución conjuntiva | loc. conj. | vale por una conjunción: ya que, así que | Complex conjunction | cx. conj. | counts as a conjunction: as soon as`,
  funsin: `
# s | Sujeto | Suj. | concuerda con el verbo; en gramática formal, el especificador de la oración | Subject | Subj | agrees with the verb; in formal grammar, the specifier of the clause
s.pac | Sujeto paciente | Suj. pac. | recibe la acción: la carta fue escrita | Passive subject | Subj pass | receives the action: the letter was written
s.ora | Sujeto oracional | Suj. orac. | es una oración entera: me gusta que llueva | Clausal subject | Subj cl | is a whole clause: that it rains is good
s.tac | Sujeto tácito | Suj. tác. | no se dice: lo indica el verbo, y se marca sobre él: vine | Null subject | Subj null | not said: the verb tells it | es
s.exp | Sujeto expletivo | Suj. expl. | ocupa el lugar y no nombra nada | Dummy subject | Subj dum | fills the place and names nothing: it is late | en
# p | Predicado | Pred. | lo que se dice del sujeto; en gramática formal, el sintagma verbal | Predicate | Pred | what is said of the subject; in formal grammar, the verb phrase
p.nuc | Núcleo del predicado | N. pred. | el verbo, o el auxiliar y su verbo | Predicator | P | the verb, or the auxiliaries and their verb
p.atr | Atributo | Atr. | con ser, estar o parecer dice cómo es el sujeto: la casa es blanca | Subject complement | SC | after be or seem, says what the subject is like: the house is white
p.pvs | Predicativo del sujeto | Pvo. suj. | con otro verbo, dice cómo está el sujeto: llegó cansada | Depictive | Depict | with another verb, says how the subject is: she arrived tired
p.pvo | Predicativo del objeto | Pvo. obj. | dice cómo está lo que recibe la acción: la dejó abierta | Object complement | OC | says how the object is: left it open
# c | Complemento del verbo | Compl. | lo que el verbo pide; en gramática formal, su complemento | Complement of the verb | Compl | what the verb asks for; in formal grammar, its complement
c.cd | Complemento directo | CD | lo que la acción alcanza, y se cambia por lo, la: cose la casa | Direct object | DO | what the action reaches: sews the house
c.ci | Complemento indirecto | CI | a quién le llega, y se cambia por le: escribe a su madre | Indirect object | IO | whom it reaches: gave her a letter
c.cr | Complemento de régimen | CRég | el verbo exige esa preposición: depende de vos | Prepositional complement | PC | the verb demands that preposition: depends on you
c.cl | Complemento locativo | C. loc. | el verbo exige un lugar: vive en el puerto | Locative complement | LC | the verb demands a place: lives by the harbour
c.ca | Complemento agente | CAg | quién lo hace, en una pasiva: por la lluvia | Agent phrase | Agent | who does it, in a passive: by the rain
# a | Circunstancial | CC | se agrega y podría faltar; en gramática formal, un adjunto | Adverbial | Advl | added, and could be left out; in formal grammar, an adjunct
a.lug | Circunstancial de lugar | CC lugar | dónde: canta en el patio | Adverbial of place | A place | where: sings in the yard
a.tie | Circunstancial de tiempo | CC tiempo | cuándo: vuelve de noche | Adverbial of time | A time | when: returns at night
a.mod | Circunstancial de modo | CC modo | cómo: cae sin ruido | Adverbial of manner | A manner | how: falls without a sound
a.cau | Circunstancial de causa | CC causa | por qué: tiembla de frío | Adverbial of reason | A reason | why: trembles with cold
a.fin | Circunstancial de finalidad | CC fin | para qué: canta para dormirlo | Adverbial of purpose | A purp. | what for: sings to lull him
a.can | Circunstancial de cantidad | CC cant. | cuánto: llueve mucho | Adverbial of degree | A degree | how much: rains a lot
a.ins | Circunstancial de instrumento | CC instr. | con qué: cose con hilo negro | Adverbial of instrument | A instr. | with what: sews with black thread
a.com | Circunstancial de compañía | CC comp. | con quién: camina con su sombra | Adverbial of company | A comp. | with whom: walks with her shadow
a.cnd | Circunstancial de condición | CC cond. | en qué caso: si vuelve | Adverbial of condition | A cond. | in what case: if he returns
a.con | Circunstancial de concesión | CC conc. | a pesar de qué: aunque llueva | Adverbial of concession | A conc. | in spite of what: though it rains
# n | Dentro del sintagma | en sint. | qué lugar ocupa alrededor del núcleo | Inside the phrase | in phr. | what place it takes around the head | sin
n.nuc | Núcleo | Núc. | da nombre y clase al sintagma: la casa vieja | Head | H | gives the phrase its name and class: the old house
n.esp | Especificador | Espec. | delimita al núcleo: la, tres, muy | Specifier | Spec | delimits the head: the, three, very
n.com | Complemento del núcleo | C. núc. | el núcleo lo pide: miedo a la noche | Complement of the head | Comp | the head asks for it: fear of the night
n.mod | Modificador | Mod. | se agrega y podría faltar: casa vieja | Modifier | Mod | added, and could be left out: old house
n.apo | Aposición | Apos. | un nombre que explica a otro: mi madre, costurera | Apposition | Appos | a noun that explains another: my mother, a seamstress
n.ter | Término de preposición | Térm. | lo que sigue a la preposición: a la noche | Object of the preposition | O prep | what follows the preposition: to the night
# f | Al margen de la oración | al margen | no depende del verbo | Outside the clause | outside | does not depend on the verb | sin
f.voc | Vocativo | Voc. | a quién se llama: noche, no te vayas | Vocative | Voc | whom one calls: night, do not leave
f.ora | Adjunto oracional | Adj. orac. | opina sobre todo lo dicho: por suerte, | Disjunct | Disjunct | comments on all that is said: luckily,
f.con | Conector | Conect. | une con lo anterior: sin embargo, | Conjunct | Conjunct | links with what came before: however,`,
  oracional: `
# e | Enunciativa | enunc. | afirma o describe algo; también se llama declarativa o aseverativa | Declarative | decl. | states or describes something
e.afi | Enunciativa afirmativa | enunc. afirm. | dice que es así: la lluvia cose la casa | Affirmative declarative | decl. affirm. | says it is so: the rain sews the house
e.neg | Enunciativa negativa | enunc. neg. | dice que no es así: nadie pregunta | Negative declarative | decl. neg. | says it is not so: no one asks
# i | Interrogativa | interr. | pregunta | Interrogative | interr. | asks
i.tot | Interrogativa total | interr. total | se responde sí o no: ¿vino alguien? | Yes/no question | y/n quest. | answered yes or no: did anyone come?
i.par | Interrogativa parcial | interr. parcial | pregunta un dato: ¿quién vino? | Wh- question | wh- quest. | asks for one thing: who came?
i.alt | Interrogativa disyuntiva | interr. disy. | da a elegir: ¿te vas o te quedás? | Alternative question | alt. quest. | offers a choice: are you leaving or staying?
i.ape | Con pregunta final | interr. final | afirma y pide acuerdo: llueve, ¿no? | Tag question | tag quest. | states and asks for agreement: it is raining, isn't it?
i.ind | Interrogativa indirecta | interr. ind. | va dentro de otra: no sé quién vino | Indirect question | ind. quest. | sits inside another: I do not know who came
i.ret | Interrogativa retórica | interr. ret. | no espera respuesta: ¿quién no lo sabe? | Rhetorical question | rhet. quest. | expects no answer: who does not know?
# x | Exclamativa | exclam. | dice con emoción | Exclamative | excl. | says with emotion
x.par | Exclamativa con qué, cuánto, cómo | exclam. parcial | exclama sobre una parte: ¡qué noche! | Exclamative with what, how | wh- excl. | exclaims about one part: what a night!
x.tot | Exclamativa total | exclam. total | exclama la oración entera: ¡ha vuelto! | Whole exclamation | excl. whole | exclaims the whole clause: he is back!
# m | Imperativa o exhortativa | exhort. | busca que alguien haga algo | Imperative | imper. | wants someone to do something
m.man | De mandato | mandato | ordena: callate | Command | command | orders: be quiet
m.rue | De ruego | ruego | pide o invita: quedate un poco más | Request | request | asks or invites: stay a little longer
m.pro | De prohibición | prohib. | pide que no: no te vayas | Prohibition | prohib. | asks not to: do not go gentle
m.inc | Que incluye a quien habla | incluy. | nos llama a todos: cantemos | With let's | let's | calls on us all: let us go then
# d | Desiderativa | desid. | desea: ojalá llueva | Optative | opt. | wishes: may it rain
d.irr | Deseo que ya no puede cumplirse | desid. irreal | ojalá hubiera venido | Unreal wish | unreal wish | if only she had come
# u | Dubitativa | dubit. | duda: tal vez llueva | Dubitative | dub. | doubts: perhaps it will rain`,
  diatesis: `
# a | Voz activa | activa | el sujeto hace lo que dice el verbo | Active voice | active | the subject does what the verb says
a.ref | Reflexiva | reflex. | lo hace y lo recibe: se mira | Reflexive | reflex. | does it and receives it: sees herself
a.rec | Recíproca | recípr. | uno al otro: se miran | Reciprocal | recip. | one to the other: they see each other
a.cau | Causativa | causat. | hace que otro lo haga: hizo caer la taza | Causative | causat. | makes another do it: made the cup fall
# p | Voz pasiva | pasiva | el sujeto recibe la acción | Passive voice | passive | the subject receives the action
p.per | Pasiva perifrástica | pas. ser | con ser y participio: fue escrita por ella | Be-passive | be-pass. | with be and a participle: was written by her
p.cor | Pasiva sin agente | pas. sin ag. | calla quién lo hizo: fue escrita | Short passive | short pass. | does not say who did it: was written
p.ref | Pasiva refleja | pas. refl. | con se, y el verbo concuerda: se venden casas | Reflexive passive | refl. pass. | with se, in Spanish: se venden casas | es
p.get | Pasiva con get | get-pas. | con get y participio | Get-passive | get-pass. | with get and a participle: got broken | en
p.est | Pasiva de resultado | pas. estar | cómo quedó: la puerta está cerrada | Stative passive | stat. pass. | how it was left: the door is closed
# m | Voz media | media | le ocurre al sujeto, sin que nadie lo haga: el barco se hundió | Middle voice | middle | it happens to the subject, with no one doing it: the ship sank
m.gen | Media genérica | media gen. | es propio de la cosa: este vidrio se rompe fácil | Generic middle | gen. middle | it is in its nature: this glass breaks easily
# i | Impersonal | impers. | no hay sujeto | Impersonal | impers. | there is no real subject
i.se | Impersonal con se | imp. se | cualquiera, nadie en particular: se vive bien | Generic one, you | generic | anyone, no one in particular: one never knows
i.nat | Del tiempo o la naturaleza | imp. natural | llueve, amanece | Weather it | weather | it rains, it is getting dark
i.hay | Con haber | imp. haber | dice que algo existe: hay una silla sola | With there is | there is | says something exists: there is a lonely chair
i.ter | En tercera del plural | imp. 3.ª pl. | alguien, no se sabe quién: llaman a la puerta | Indefinite they | indef. they | someone, no one knows who: they say`,
  foco: `
# f | Foco | foco | lo que se pone de relieve | Focus | focus | what is brought into relief
f.con | Foco contrastivo | foco contr. | deja afuera otra posibilidad; si va adelante, va sin coma: a vos te busco | Contrastive focus | contr. focus | leaves another possibility out: it is you I seek
f.inf | Foco informativo | foco inf. | lo nuevo; suele ir al final: la trajo el viento | Information focus | inf. focus | what is new; usually comes last: the wind brought it
f.hen | Foco hendido | foco hend. | parte la oración para mostrarlo: es la lluvia la que cose | Cleft focus | cleft | splits the clause to show it: it is the rain that sews
f.par | Foco con partícula | foco part. | lo señala una palabra: solo la lluvia, hasta la silla | Focus with a particle | part. focus | a word points at it: only the rain, even the chair
f.int | Foco interrogativo | foco int. | la palabra que pregunta, siempre adelante: quién, dónde | Interrogative focus | int. focus | the word that asks, always first: who, where
# t | Tema o tópico | tema | aquello de lo que se va a hablar | Topic | topic | what is going to be talked about
t.izq | Tema adelantado | tema izq. | va adelante, con pausa, y un pronombre lo retoma: la casa, la cose la lluvia | Left-dislocated topic | left topic | goes first, with a pause, and a pronoun picks it up: the house, the rain sews it
t.mar | Marco | marco | fija dónde, cuándo o desde dónde vale lo que sigue: de noche, … | Frame | frame | sets where, when or from where the rest holds: at night, …
t.con | Tema contrastivo | tema contr. | uno frente a otro: yo canto; vos, callás | Contrastive topic | contr. topic | one against another: I sing; you, you keep silent
t.der | Tema pospuesto | tema der. | vuelve al final, como aclarando: la cose la lluvia, la casa | Right-dislocated topic | right topic | comes back at the end, as an afterthought: the rain sews it, the house
# z | Fondo | fondo | lo que ya se sabía y sostiene lo demás | Background | backgr. | what was already known and holds up the rest
# b | Enlace inicial | enlace | que, si: anuncia qué clase de oración viene | Opening link | link | that, if: announces what kind of clause is coming`,
};
/** El campo del poema donde se guarda cada capa, y la medida con que se marca de entrada. */
export const CAMPO = { clase: 'cla', funsin: 'fsi', oracional: 'ora', diatesis: 'dia', foco: 'foc' };
export const DE_ENTRADA = { clase: 'palabra', funsin: 'grupo', oracional: 'frase', diatesis: 'clausula', foco: 'grupo' };
const en = LENGUA === 'en';
/** Las familias de cada capa: { k, n, a: abreviatura, d: qué es, parte, i: su lugar, xs: [{ k, n, a, d, solo, fam }] }. La primera de xs suele ser la familia sin precisar. */
export const GRAMATICA = Object.fromEntries(Object.entries(TABLAS).map(([p, t]) => {
  const fams = [];
  for (const l of t.trim().split('\n')) {
    const es = l.startsWith('# '), [k, n1, a1, d1, n2, a2, d2, x] = l.replace(/^# /, '').split('|').map((s) => s.trim()), q = { k, n: en ? n2 : n1, a: en ? a2 : a1, d: en ? d2 : d1 };
    if (es) fams.push({ ...q, parte: x === 'parte', i: fams.length, xs: x === 'sin' ? [] : [{ ...q, fam: k }] }); else fams.at(-1).xs.push({ ...q, solo: x || '', fam: fams.at(-1).k });
  }
  return [p, fams];
}));
const DE = Object.fromEntries(Object.entries(GRAMATICA).map(([p, fs]) => [p, new Map(fs.flatMap((f) => f.xs.map((x) => [x.k, { ...x, f }])))]));
export const valorDe = (p, k) => DE[p]?.get(k);
/** Lo que se ofrece para una parte: según la lengua del poema y, en la clase, si es una palabra o algo más largo. */
export const ofrece = (p, lengua, sola) => GRAMATICA[p].filter((f) => p !== 'clase' || f.parte !== !!sola).map((f) => ({ ...f, xs: f.xs.filter((x) => !x.solo || x.solo === lengua) }));

// ---------- lo que suele ser ----------
// Las palabras gramaticales son pocas y conocidas. Se proponen; decide quien lee: «la» puede ser artículo o pronombre.
const SUELE = {
  es: `d.def: el|d.def p.per: la los las lo|d.ind: un una unos unas|d.dem: este esta estos estas ese esa esos esas aquel aquella aquellos aquellas|p.dem: esto eso aquello|d.pos: mi mis tu tus su sus nuestro nuestra nuestros nuestras vuestro vuestra|p.pos: mío mía míos mías tuyo tuya tuyos tuyas suyo suya suyos suyas
d.cua p.ind: todo toda todos todas mucho mucha muchos muchas poco poca pocos pocas alguno alguna algunos algunas ninguno ninguna varios varias tanta tantos tantas|d.cua: cada algún ningún|p.ind: alguien nadie nada algo|d.num: dos tres cuatro cinco seis siete ocho nueve diez cien mil
p.per: yo tú vos él ella ello nosotros nosotras vosotros ellos ellas usted ustedes mí ti conmigo contigo me te nos os le les|p.ref p.per: se|p.ref: sí consigo|p.rel: quien quienes|q.com p.rel: que|p.int: quién quiénes cuál cuáles|p.int d.int: qué|r.int: cómo dónde cuándo adónde|r.int d.int: cuánto cuánta cuántos cuántas
r.rel: donde adonde|r.rel q.tem: cuando|q.cmp r.rel: como|q.con: aunque|q.cau: porque pues|q.cnd q.com: si|q.tem: mientras|q.ila: conque|c.cop: y e ni|c.dis: o u|c.adv: pero sino mas
e: a ante bajo con contra de desde durante en entre hacia hasta para por según sin sobre tras|e.con: al del
r.neg: no tampoco|r.neg r.tie: nunca jamás|r.tie: ya hoy ayer siempre ahora luego después antes todavía aún entonces|r.lug: aquí ahí allí allá acá lejos cerca arriba abajo adentro afuera dentro fuera|r.can: muy más menos tan casi|r.mod: bien mal así despacio|r.afi: también|r.foc: solo sólo incluso|r.dud: quizás quizá acaso
v.cop v.aux: es son era eran fue fueron soy eres sos somos sea|v.cop v.aux: está están estaba estaban|v.aux: he has ha hemos han había habían habrá|v.imp: hay hubo|i: ay oh ah eh ojalá`,
  en: `d.def: the|d.ind: a an|d.dem p.dem: this these those|q.com d.dem p.dem: that|d.pos: my your his its our their|p.per d.pos: her|p.pos: mine yours hers ours theirs|d.cua p.ind: all some any many much few both another most|d.cua: every no|d.num: one two three four five six seven eight nine ten hundred thousand
p.per: i you he she we they me him us them|p.per p.exp: it|p.exp r.lug: there|p.ref: myself yourself himself herself itself ourselves themselves|p.ind: someone somebody something anyone anybody anything nobody nothing everyone everybody everything none|p.rel p.int: who whom whose which|p.int d.int: what|r.int r.rel: where when why|r.int: how
c.cop: and nor|c.dis: or|c.adv: but yet|q.cau: because|q.con: although though|q.cnd: if unless|q.com: whether|q.tem: while until till|q.cmp: than|q.cmp e: as|q.cau e: for since
e: of in on at by with from into upon about against among between beneath beside beyond toward towards through under without within across behind|e v.inf: to|e e.par: up down out off over
r.neg: not never|r.tie: now then always still already today yesterday soon often ever again once|r.lug: here away|r.can: very too so almost quite more less|r.foc: only even just|r.afi: also yes|r.dud: perhaps maybe
v.cop v.aux: is are was were am be been being|v.aux v.tra: have has had do does did|v.mod: can could will would shall should may might must|i: oh ah alas o`,
};
const limpia = (t) => t.toLowerCase().replace(/[^\p{L}’'-]/gu, '').replace(/’/g, "'");
const LEXICO = Object.fromEntries(Object.entries(SUELE).map(([l, s]) => { const m = new Map(); for (const q of s.split(/[|\n]/)) { const [ks, ws] = q.split(':'); for (const w of ws.trim().split(' ')) if (!m.has(w)) m.set(w, ks.trim().split(' ')); } return [l, m]; }));
/** Qué clase suele tener una palabra: de una a tres claves, la más frecuente primero. Vacío si depende del poema. */
export function claseProbable(t, lengua = 'es') {
  const w = limpia(t), de = LEXICO[lengua === 'en' ? 'en' : 'es'].get(w); if (de) return de;
  return (lengua === 'en' ? /.{3}ly$/ : /.{3}mente$/).test(w) && !(lengua === 'en' && /^(family|lonely|lovely|holy|early|belly|only|july|jelly|silly|ugly)$/.test(w)) ? ['r.mod'] : [];
}
const PREGUNTA = /^(qué|quién|quiénes|cuál|cuáles|cómo|dónde|cuándo|cuánt[oa]s?|adónde|who|whom|whose|what|which|where|when|why|how)$/, NIEGA = /^(no|nunca|jamás|nadie|nada|ningún|ningun[oa]|tampoco|ni|not|never|nobody|nothing|none|neither|nor)$/;
/**
 * Sugerencias para una parte. ws: sus palabras, { t, pre, post }; sig: si abre o cierra su oración, { abre, cierra }.
 * Salen de la puntuación, el orden y unas pocas palabras: sirven para tener cerca lo más probable, no para analizar solas.
 */
export function sugiere(p, ws, lengua = 'es', sig = {}) {
  const T = ws.map((w) => limpia(w.t)), hay = (r) => T.some((t) => r.test(t)), fin = ws.at(-1)?.post || '', todo = ws.map((w) => (w.pre || '') + (w.post || '')).join(''), ing = lengua === 'en', prep = LEXICO[ing ? 'en' : 'es'].get(T[0])?.some((k) => k[0] === 'e');
  if (p === 'clase') { if (ws.length === 1 && sig.sola !== false) return claseProbable(ws[0].t, lengua); return prep ? ['g.p'] : ['g.n', 'g.v']; }
  if (p === 'oracional') {
    if (/[?¿]/.test(todo)) return hay(PREGUNTA) ? ['i.par', 'i.ret'] : ['i.tot', 'i.ret']; if (hay(/^ojalá$/)) return ['d', 'd.irr']; if (hay(/^(quizás?|acaso|perhaps|maybe)$/)) return ['u'];
    if (/[!¡]/.test(todo)) return hay(PREGUNTA) ? ['x.par'] : ['x.tot', 'm']; return hay(NIEGA) ? ['e.neg', 'm.pro'] : ['e.afi', 'm'];
  }
  if (p === 'diatesis') {
    const ser = ing ? /^(is|are|was|were|be|been|being|am)$/ : /^(es|son|era|eran|fue|fueron|sea|será|serán|sido|ser)$/, par = ing ? /.{2}(ed|en)$/ : /.{2}([ai]d|t|ch|st)[oa]s?$/;
    if (T.some((t, i) => ser.test(t) && T.slice(i + 1, i + 3).some((x) => par.test(x)))) return ['p.per', 'p.cor']; if (!ing && hay(/^hay$/)) return ['i.hay']; if (ing && T[0] === 'there') return ['i.hay']; if (!ing && hay(/^se$/)) return ['m', 'p.ref', 'i.se', 'a.ref']; return ['a'];
  }
  if (p === 'funsin') return prep ? ['a', 'c.cr', 'n.com'] : ['s', 'c.cd', 'p'];
  if (p === 'foco') return T.length < 3 && hay(PREGUNTA) ? ['f.int'] : /^(solo|sólo|incluso|only|even)$/.test(T[0]) ? ['f.par'] : sig.abre && /[,:;—]/.test(fin) ? ['t.mar', 't.izq'] : sig.cierra ? ['f.inf'] : sig.abre ? ['t', 'f.con'] : [];
  return [];
}
