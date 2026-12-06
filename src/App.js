import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, Button, Image, ScrollView, StyleSheet } from 'react-native';

import firebase from 'firebase';
import 'firebase/auth';
import 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCL6dToKQTVISrfn3S1ixXu0QA7tFZXB7I",
  authDomain: "projetowill-32a0f.firebaseapp.com",
  projectId: "projetowill-32a0f",
  storageBucket: "projetowill-32a0f.firebasestorage.app",
  messagingSenderId: "526013036924",
  appId: "1:526013036924:web:b503ff854d4d86cd988cf9",
  measurementId: "G-DJY9J13HV6"
};

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const emojis = { pedra: '✊', papel: '✋', tesoura: '✌️' };

// retorna 'vitoria', 'empate' ou 'derrota'
function verificar(jogador, maquina) {
  if (jogador === maquina) return 'empate';
  if (jogador === 'pedra' && maquina === 'tesoura') return 'vitoria';
  if (jogador === 'papel' && maquina === 'pedra') return 'vitoria';
  if (jogador === 'tesoura' && maquina === 'papel') return 'vitoria';
  return 'derrota';
}

function escolherMaquina() {
  const opcoes = ['pedra', 'papel', 'tesoura'];
  return opcoes[Math.floor(Math.random() * 3)];
}

function traduzirErro(error) {
  if (error.code === 'auth/email-already-in-use') return 'Esse e-mail já está cadastrado';
  if (error.code === 'auth/invalid-email') return 'E-mail inválido';
  if (error.code === 'auth/weak-password') return 'A senha precisa ter no mínimo 6 caracteres';
  if (error.code === 'auth/network-request-failed') return 'Sem internet';
  if (error.message && error.message.includes('INVALID_LOGIN_CREDENTIALS')) return 'E-mail ou senha incorretos';
  if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') return 'E-mail ou senha incorretos';
  return 'Erro: ' + error.message;
}

// mostra a foto do link; se não tiver foto (ou o link estiver errado), mostra a inicial do nome
function Foto({ url, nome, tamanho }) {
  const [deuErro, setDeuErro] = useState(false);

  useEffect(() => {
    setDeuErro(false);
  }, [url]);

  const estilo = { width: tamanho, height: tamanho, borderRadius: tamanho / 2 };

  if (url && !deuErro) {
    return <Image source={{ uri: url }} style={estilo} onError={() => setDeuErro(true)} />;
  }
  return (
    <View style={[estilo, styles.semFoto]}>
      <Text style={{ fontSize: tamanho / 2, fontWeight: 'bold', color: '#fff' }}>
        {(nome || '?').charAt(0).toUpperCase()}
      </Text>
    </View>
  );
}

// ---------- LOGIN ----------
function Login({ mudarTela }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  async function entrar() {
    if (email === '' || senha === '') {
      setErro('Preencha o e-mail e a senha');
      return;
    }
    try {
      await firebase.auth().signInWithEmailAndPassword(email, senha);
    } catch (error) {
      setErro(traduzirErro(error));
    }
  }

  return (
    <View style={styles.fundo}>
    <View style={styles.caixa}>
      <Text style={styles.titulo}>Login</Text>
      <TextInput style={styles.input} placeholder="E-mail" value={email}
        onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Senha" value={senha}
        onChangeText={setSenha} secureTextEntry />
      <Text style={styles.erro}>{erro}</Text>
      <View style={styles.botao}><Button title="Entrar" onPress={entrar} color="#2e7d32" /></View>
      <View style={styles.botao}><Button title="Criar conta" onPress={() => mudarTela('cadastro')} color="#1976d2" /></View>
    </View>
    </View>
  );
}

// ---------- CADASTRO ----------
function Cadastro({ mudarTela }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [foto, setFoto] = useState('');
  const [erro, setErro] = useState('');

  async function cadastrar() {
    if (nome === '' || email === '' || senha === '') {
      setErro('Preencha todos os campos');
      return;
    }
    if (foto !== '' && !foto.startsWith('http')) {
      setErro('O link da foto precisa começar com http');
      return;
    }
    try {
      const resultado = await firebase.auth().createUserWithEmailAndPassword(email, senha);
      const usuario = resultado.user;
      await usuario.updateProfile({ displayName: nome, photoURL: foto.trim() });
      // cria o jogador no banco com tudo zerado
      await firebase.firestore().collection('jogadores').doc(usuario.uid).set({
        nome: nome,
        foto: foto.trim(),
        pontos: 0,
        vitorias: 0,
        empates: 0,
        derrotas: 0
      });
    } catch (error) {
      setErro(traduzirErro(error));
    }
  }

  return (
    <View style={styles.fundo}>
    <View style={styles.caixa}>
      <Text style={styles.titulo}>Cadastro</Text>
      <TextInput style={styles.input} placeholder="Nome" value={nome}
        onChangeText={setNome} maxLength={30} />
      <TextInput style={styles.input} placeholder="E-mail" value={email}
        onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Senha (mínimo 6)" value={senha}
        onChangeText={setSenha} secureTextEntry />
      <TextInput style={styles.input} placeholder="Link da foto (opcional)" value={foto}
        onChangeText={setFoto} autoCapitalize="none" />
      <View style={styles.centroFoto}>
        <Foto url={foto.trim()} nome={nome} tamanho={80} />
      </View>
      <Text style={styles.erro}>{erro}</Text>
      <View style={styles.botao}><Button title="Cadastrar" onPress={cadastrar} color="#2e7d32" /></View>
      <View style={styles.botao}><Button title="Voltar" onPress={() => mudarTela('login')} color="#757575" /></View>
    </View>
    </View>
  );
}

// ---------- JOGO ----------
function Jogo({ usuario, mudarTela }) {
  const [jogador, setJogador] = useState(null);
  const [minhaJogada, setMinhaJogada] = useState('');
  const [jogadaMaquina, setJogadaMaquina] = useState('');
  const [resultado, setResultado] = useState('');
  const [erro, setErro] = useState('');

  // fica escutando o placar no banco
  useEffect(() => {
    const parar = firebase.firestore().collection('jogadores').doc(usuario.uid)
      .onSnapshot(
        (doc) => setJogador(doc.data()),
        () => setErro('Erro ao ler o banco. Veja as regras do Firestore.')
      );
    return parar;
  }, []);

  async function jogar(escolha) {
    const maquina = escolherMaquina();
    const res = verificar(escolha, maquina);
    setMinhaJogada(escolha);
    setJogadaMaquina(maquina);
    setResultado(res);

    let pontos = 0;
    if (res === 'vitoria') pontos = 1; // só pontua quando ganha do computador

    const soma = firebase.firestore.FieldValue.increment;
    try {
      await firebase.firestore().collection('jogadores').doc(usuario.uid).set({
        nome: usuario.displayName || 'Jogador',
        pontos: soma(pontos),
        vitorias: soma(res === 'vitoria' ? 1 : 0),
        empates: soma(res === 'empate' ? 1 : 0),
        derrotas: soma(res === 'derrota' ? 1 : 0)
      }, { merge: true });
    } catch (error) {
      setErro('Erro ao salvar o resultado. Veja as regras do Firestore.');
    }
  }

  let textoResultado = 'Escolha uma opção';
  if (resultado === 'vitoria') textoResultado = 'Você ganhou! (+1 ponto)';
  if (resultado === 'empate') textoResultado = 'Empate (sem pontos)';
  if (resultado === 'derrota') textoResultado = 'Você perdeu';

  let corResultado = '#333';
  if (resultado === 'vitoria') corResultado = '#2e7d32';
  if (resultado === 'empate') corResultado = '#f9a825';
  if (resultado === 'derrota') corResultado = '#c62828';

  return (
    <View style={styles.fundo}>
    <View style={styles.caixa}>
      <Text style={styles.titulo}>Pedra, Papel ou Tesoura</Text>
      <View style={styles.centroFoto}>
        <Foto url={jogador ? jogador.foto : ''} nome={usuario.displayName} tamanho={80} />
      </View>
      <Text style={styles.texto}>Jogador: {usuario.displayName}</Text>
      {jogador && (
        <Text style={styles.texto}>
          Pontos: {jogador.pontos} | Vitórias: {jogador.vitorias} | Empates: {jogador.empates} | Derrotas: {jogador.derrotas}
        </Text>
      )}

      <Text style={styles.texto}>Você: {emojis[minhaJogada] || '-'}</Text>
      <Text style={styles.texto}>Máquina: {emojis[jogadaMaquina] || '-'}</Text>
      <Text style={[styles.resultado, { color: corResultado }]}>{textoResultado}</Text>

      <View style={styles.botao}><Button title="✊ Pedra" onPress={() => jogar('pedra')} color="#1976d2" /></View>
      <View style={styles.botao}><Button title="✋ Papel" onPress={() => jogar('papel')} color="#1976d2" /></View>
      <View style={styles.botao}><Button title="✌️ Tesoura" onPress={() => jogar('tesoura')} color="#1976d2" /></View>
      <Text style={styles.erro}>{erro}</Text>

      <View style={styles.botao}><Button title="👥 Jogar contra outro usuário" onPress={() => mudarTela('lobby')} color="#6a1b9a" /></View>
      <View style={styles.botao}><Button title="🏆 Ver ranking" onPress={() => mudarTela('ranking')} color="#f57c00" /></View>
      <View style={styles.botao}><Button title="Sair" onPress={() => firebase.auth().signOut()} color="#757575" /></View>
    </View>
    </View>
  );
}

// ---------- RANKING ----------
function Ranking({ usuario, mudarTela }) {
  const [lista, setLista] = useState([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const parar = firebase.firestore().collection('jogadores').orderBy('pontos', 'desc')
      .onSnapshot(
        (snapshot) => {
          const jogadores = [];
          snapshot.forEach((doc) => {
            const dados = doc.data();
            const jaJogou = dados.vitorias + dados.empates + dados.derrotas > 0;
            // só entra quem já jogou (e o usuário logado, sempre)
            if (jaJogou || doc.id === usuario.uid) {
              jogadores.push({ id: doc.id, ...dados });
            }
          });
          // mais pontos primeiro; se empatar, ordem alfabética
          jogadores.sort((a, b) => b.pontos - a.pontos || a.nome.localeCompare(b.nome));
          setLista(jogadores);
        },
        () => setErro('Erro ao ler o banco. Veja as regras do Firestore.')
      );
    return parar;
  }, []);

  // posição do usuário logado na lista
  const posicao = lista.findIndex((j) => j.id === usuario.uid);

  // mostra 4 antes + o usuário + 4 depois (9 no total)
  let inicio = posicao - 4;
  let fim = posicao + 4;
  if (inicio < 0) {
    fim = fim - inicio; // sobrou espaço em cima, mostra mais embaixo
    inicio = 0;
  }
  if (fim > lista.length - 1) {
    inicio = inicio - (fim - (lista.length - 1)); // sobrou espaço embaixo, mostra mais em cima
    fim = lista.length - 1;
  }
  if (inicio < 0) inicio = 0;

  const visiveis = posicao === -1 ? [] : lista.slice(inicio, fim + 1);

  return (
    <View style={styles.fundo}>
    <View style={styles.caixa}>
      <Text style={styles.titulo}>Ranking</Text>
      <Text style={styles.erro}>{erro}</Text>

      {visiveis.map((item, i) => (
        <View key={item.id} style={[styles.linha, item.id === usuario.uid && styles.linhaMinha]}>
          <Text style={styles.ordem}>{inicio + i + 1}º</Text>
          <Foto url={item.foto} nome={item.nome} tamanho={36} />
          <Text style={styles.textoLinha}>{item.nome}</Text>
          <Text style={styles.pontos}>{item.pontos} pts</Text>
        </View>
      ))}

      {lista.length < 9 && (
        <Text style={styles.texto}>Só {lista.length} jogador(es) no ranking por enquanto.</Text>
      )}

      <View style={styles.botao}><Button title="Voltar" onPress={() => mudarTela('jogo')} color="#757575" /></View>
    </View>
    </View>
  );
}

// ---------- MULTIPLAYER ----------

// Depois que a partida termina, cada jogador soma o seu próprio resultado no placar.
// Uma transação evita contar a mesma partida duas vezes.
async function creditarPartida(partidaId, usuario) {
  const db = firebase.firestore();
  const refPartida = db.collection('partidas').doc(partidaId);
  const refJogador = db.collection('jogadores').doc(usuario.uid);

  await db.runTransaction(async (t) => {
    const doc = await t.get(refPartida);
    const p = doc.data();
    if (p.status !== 'finalizada') return;
    if (p.creditados && p.creditados[usuario.uid]) return;

    const soma = firebase.firestore.FieldValue.increment;
    const venceu = p.vencedor === usuario.uid;
    const empatou = p.vencedor === 'empate';

    t.set(refJogador, {
      nome: usuario.displayName || 'Jogador',
      pontos: soma(venceu ? 1 : 0),
      vitorias: soma(venceu ? 1 : 0),
      empates: soma(empatou ? 1 : 0),
      derrotas: soma(!venceu && !empatou ? 1 : 0)
    }, { merge: true });
    t.update(refPartida, { ['creditados.' + usuario.uid]: true });
  });
}

// lista de partidas: criar, entrar em uma aberta ou continuar uma minha
function Lobby({ usuario, mudarTela, abrirPartida }) {
  const [abertas, setAbertas] = useState([]);
  const [criadas, setCriadas] = useState([]);
  const [convidadas, setConvidadas] = useState([]);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const partidas = firebase.firestore().collection('partidas');
    const erroBanco = () => setErro('Erro ao ler o banco. Veja as regras do Firestore.');
    const ler = (snapshot, guardar) => {
      const lista = [];
      snapshot.forEach((doc) => {
        lista.push({ id: doc.id, ...doc.data() });
      });
      guardar(lista);
    };

    const parar1 = partidas.where('status', '==', 'aguardando').onSnapshot((s) => ler(s, setAbertas), erroBanco);
    const parar2 = partidas.where('criadorId', '==', usuario.uid).onSnapshot((s) => ler(s, setCriadas), erroBanco);
    const parar3 = partidas.where('convidadoId', '==', usuario.uid).onSnapshot((s) => ler(s, setConvidadas), erroBanco);
    return () => {
      parar1();
      parar2();
      parar3();
    };
  }, []);

  async function criar() {
    setErro('');
    try {
      const ref = await firebase.firestore().collection('partidas').add({
        criadorId: usuario.uid,
        criadorNome: usuario.displayName || 'Jogador',
        convidadoId: null,
        convidadoNome: '',
        status: 'aguardando',
        vez: usuario.uid,
        jogadaCriador: '',
        jogadaConvidado: '',
        vencedor: '',
        creditados: {},
        criadoEm: Date.now()
      });
      abrirPartida(ref.id);
    } catch (error) {
      setErro('Não foi possível criar a partida. Veja as regras do Firestore.');
    }
  }

  async function entrar(partida) {
    setErro('');
    const db = firebase.firestore();
    const ref = db.collection('partidas').doc(partida.id);
    try {
      // transação: se duas pessoas tentarem entrar juntas, só uma consegue
      await db.runTransaction(async (t) => {
        const doc = await t.get(ref);
        const atual = doc.data();
        if (atual.status !== 'aguardando' || atual.convidadoId) {
          throw new Error('Essa partida já foi ocupada');
        }
        t.update(ref, {
          convidadoId: usuario.uid,
          convidadoNome: usuario.displayName || 'Jogador',
          status: 'jogando',
          vez: atual.criadorId
        });
      });
      abrirPartida(partida.id);
    } catch (error) {
      setErro(error.message);
    }
  }

  const minhas = [...criadas, ...convidadas].filter((p) => p.status !== 'finalizada');
  const disponiveis = abertas.filter((p) => p.criadorId !== usuario.uid);

  function textoMinha(p) {
    if (p.status === 'aguardando') return 'Aguardando um adversário';
    const outro = p.criadorId === usuario.uid ? p.convidadoNome : p.criadorNome;
    return p.vez === usuario.uid ? 'Contra ' + outro + ' - SUA VEZ' : 'Contra ' + outro + ' - aguardando ele';
  }

  return (
    <View style={styles.fundo}>
    <ScrollView style={styles.caixa}>
      <Text style={styles.titulo}>Multiplayer</Text>
      <Text style={styles.erro}>{erro}</Text>

      <View style={styles.botao}><Button title="Criar nova partida" onPress={criar} color="#2e7d32" /></View>

      <Text style={styles.subtitulo}>Minhas partidas</Text>
      {minhas.length === 0 && <Text style={styles.texto}>Nenhuma partida em andamento.</Text>}
      {minhas.map((p) => (
        <View key={p.id} style={styles.cartao}>
          <Text style={styles.texto}>{textoMinha(p)}</Text>
          <Button title="Abrir" onPress={() => abrirPartida(p.id)} color="#1976d2" />
        </View>
      ))}

      <Text style={styles.subtitulo}>Partidas abertas</Text>
      {disponiveis.length === 0 && <Text style={styles.texto}>Ninguém está esperando adversário.</Text>}
      {disponiveis.map((p) => (
        <View key={p.id} style={styles.cartao}>
          <Text style={styles.texto}>{p.criadorNome} quer jogar</Text>
          <Button title="Entrar" onPress={() => entrar(p)} color="#f57c00" />
        </View>
      ))}

      <View style={styles.botao}><Button title="Voltar" onPress={() => mudarTela('jogo')} color="#757575" /></View>
    </ScrollView>
    </View>
  );
}

// uma partida: cada jogador joga na sua vez
function Partida({ usuario, partidaId, mudarTela }) {
  const [partida, setPartida] = useState(null);
  const [existe, setExiste] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const parar = firebase.firestore().collection('partidas').doc(partidaId)
      .onSnapshot(
        (doc) => {
          if (doc.exists) setPartida({ id: doc.id, ...doc.data() });
          else setExiste(false);
        },
        () => setErro('Erro ao ler o banco. Veja as regras do Firestore.')
      );
    return parar;
  }, []);

  async function jogar(escolha) {
    setEnviando(true);
    setErro('');
    const db = firebase.firestore();
    const ref = db.collection('partidas').doc(partidaId);
    try {
      await db.runTransaction(async (t) => {
        const doc = await t.get(ref);
        const atual = doc.data();
        if (atual.status !== 'jogando' || atual.vez !== usuario.uid) {
          throw new Error('Não é a sua vez');
        }
        if (atual.criadorId === usuario.uid) {
          // quem criou joga primeiro; passa a vez para o outro
          t.update(ref, { jogadaCriador: escolha, vez: atual.convidadoId });
        } else {
          // o segundo jogador fecha a partida e define o vencedor
          const res = verificar(escolha, atual.jogadaCriador);
          let vencedor = 'empate';
          if (res === 'vitoria') vencedor = usuario.uid;
          if (res === 'derrota') vencedor = atual.criadorId;
          t.update(ref, { jogadaConvidado: escolha, status: 'finalizada', vencedor: vencedor, vez: '' });
        }
      });
    } catch (error) {
      setErro(error.message);
    }
    setEnviando(false);
  }

  async function cancelar() {
    try {
      await firebase.firestore().collection('partidas').doc(partidaId).delete();
    } catch (error) {
      setErro('Não foi possível cancelar.');
    }
  }

  const botaoVoltar = (
    <View style={styles.botao}><Button title="Voltar" onPress={() => mudarTela('lobby')} color="#757575" /></View>
  );

  if (!existe) {
    return (
      <View style={styles.fundo}><View style={styles.caixa}>
        <Text style={styles.titulo}>Partida</Text>
        <Text style={styles.texto}>Essa partida foi cancelada.</Text>
        {botaoVoltar}
      </View></View>
    );
  }

  if (!partida) {
    return <Text style={styles.texto}>Carregando...</Text>;
  }

  const souCriador = partida.criadorId === usuario.uid;
  const adversario = souCriador ? partida.convidadoNome : partida.criadorNome;
  const minhaJogada = souCriador ? partida.jogadaCriador : partida.jogadaConvidado;
  const jogadaAdversario = souCriador ? partida.jogadaConvidado : partida.jogadaCriador;
  const finalizada = partida.status === 'finalizada';

  let situacao = '';
  let cor = '#333';
  if (partida.status === 'aguardando') {
    situacao = 'Aguardando outro jogador entrar...';
  } else if (finalizada) {
    if (partida.vencedor === 'empate') {
      situacao = 'Empate (sem pontos)';
      cor = '#f9a825';
    } else if (partida.vencedor === usuario.uid) {
      situacao = 'Você ganhou! (+1 ponto)';
      cor = '#2e7d32';
    } else {
      situacao = 'Você perdeu';
      cor = '#c62828';
    }
  } else if (partida.vez === usuario.uid) {
    situacao = 'Sua vez! Escolha uma opção';
    cor = '#1976d2';
  } else {
    situacao = 'Aguardando ' + adversario + ' jogar...';
  }

  // a jogada de quem jogou primeiro só aparece para o outro quando a partida termina
  let textoAdversario = '-';
  if (finalizada) textoAdversario = emojis[jogadaAdversario];
  else if (jogadaAdversario !== '') textoAdversario = '✔ já jogou';

  return (
    <View style={styles.fundo}>
    <View style={styles.caixa}>
      <Text style={styles.titulo}>Partida</Text>
      <Text style={styles.texto}>{usuario.displayName} x {adversario || '???'}</Text>
      <Text style={styles.texto}>Você: {emojis[minhaJogada] || '-'}</Text>
      <Text style={styles.texto}>{adversario || 'Adversário'}: {textoAdversario}</Text>
      <Text style={[styles.resultado, { color: cor }]}>{situacao}</Text>

      {partida.status === 'jogando' && partida.vez === usuario.uid && (
        <View>
          <View style={styles.botao}><Button title="✊ Pedra" onPress={() => jogar('pedra')} color="#1976d2" disabled={enviando} /></View>
          <View style={styles.botao}><Button title="✋ Papel" onPress={() => jogar('papel')} color="#1976d2" disabled={enviando} /></View>
          <View style={styles.botao}><Button title="✌️ Tesoura" onPress={() => jogar('tesoura')} color="#1976d2" disabled={enviando} /></View>
        </View>
      )}

      <Text style={styles.erro}>{erro}</Text>

      {partida.status === 'aguardando' && souCriador && (
        <View style={styles.botao}><Button title="Cancelar partida" onPress={cancelar} color="#c62828" /></View>
      )}
      {botaoVoltar}
    </View>
    </View>
  );
}

// ---------- APP ----------
export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [tela, setTela] = useState('login');
  const [carregando, setCarregando] = useState(true);
  const [partidaId, setPartidaId] = useState('');
  const creditando = useRef({});

  useEffect(() => {
    // roda quando alguém entra ou sai
    const parar = firebase.auth().onAuthStateChanged((user) => {
      setUsuario(user);
      setTela(user ? 'jogo' : 'login');
      setCarregando(false);
    });
    return parar;
  }, []);

  // fica de olho nas minhas partidas: quando uma termina, soma o resultado no meu placar
  useEffect(() => {
    if (!usuario) return;
    const partidas = firebase.firestore().collection('partidas');
    const conferir = (snapshot) => {
      snapshot.forEach((doc) => {
        const p = doc.data();
        const jaSomou = p.creditados && p.creditados[usuario.uid];
        // a chave tem o id do usuário, para não misturar contas que usam o mesmo aparelho
        const chave = usuario.uid + doc.id;
        if (p.status === 'finalizada' && !jaSomou && !creditando.current[chave]) {
          creditando.current[chave] = true;
          creditarPartida(doc.id, usuario).catch(() => {
            creditando.current[chave] = false;
          });
        }
      });
    };
    const parar1 = partidas.where('criadorId', '==', usuario.uid).onSnapshot(conferir, () => {});
    const parar2 = partidas.where('convidadoId', '==', usuario.uid).onSnapshot(conferir, () => {});
    return () => {
      parar1();
      parar2();
    };
  }, [usuario]);

  function abrirPartida(id) {
    setPartidaId(id);
    setTela('partida');
  }

  if (carregando) {
    return <Text style={styles.texto}>Carregando...</Text>;
  }

  if (!usuario) {
    if (tela === 'cadastro') return <Cadastro mudarTela={setTela} />;
    return <Login mudarTela={setTela} />;
  }

  if (tela === 'ranking') return <Ranking usuario={usuario} mudarTela={setTela} />;
  if (tela === 'lobby') return <Lobby usuario={usuario} mudarTela={setTela} abrirPartida={abrirPartida} />;
  if (tela === 'partida') return <Partida usuario={usuario} partidaId={partidaId} mudarTela={setTela} />;
  return <Jogo usuario={usuario} mudarTela={setTela} />;
}

const styles = StyleSheet.create({
  fundo: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#e3f2fd'
  },
  caixa: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#bbdefb'
  },
  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
    color: '#1565c0'
  },
  texto: {
    textAlign: 'center',
    marginBottom: 10
  },
  resultado: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    marginBottom: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 5
  },
  subtitulo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1565c0',
    marginTop: 10,
    marginBottom: 8
  },
  cartao: {
    padding: 10,
    marginBottom: 8,
    backgroundColor: '#f5f5f5',
    borderRadius: 5
  },
  linhaMinha: {
    backgroundColor: '#fff3cd',
    borderWidth: 1,
    borderColor: '#f9a825'
  },
  ordem: {
    width: 36,
    fontWeight: 'bold'
  },
  pontos: {
    fontWeight: 'bold',
    color: '#1565c0'
  },
  textoLinha: {
    flex: 1,
    marginLeft: 10
  },
  lista: {
    maxHeight: 400,
    marginBottom: 10
  },
  centroFoto: {
    alignItems: 'center',
    marginBottom: 10
  },
  semFoto: {
    backgroundColor: '#1976d2',
    alignItems: 'center',
    justifyContent: 'center'
  },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 5,
    padding: 8,
    marginBottom: 10
  },
  botao: {
    marginBottom: 10
  },
  erro: {
    color: 'red',
    textAlign: 'center',
    marginBottom: 10
  }
});