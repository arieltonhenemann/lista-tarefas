import { useEffect, useState } from 'react';
import { Plus, ListChecks, ChevronLeft, Loader2, Trash2 } from 'lucide-react';
import { listaService } from './services/listaService';
import type { Lista, Item } from './types';
import './index.css';

function App() {
  // --- ESTADOS ---
  const [listas, setListas] = useState<Lista[]>([]);
  const [loading, setLoading] = useState(true);
  const [estaModalAberto, setEstaModalAberto] = useState(false);
  const [novoNomeLista, setNovoNomeLista] = useState('');

  const [listaSelecionada, setListaSelecionada] = useState<Lista | null>(null);
  const [itens, setItens] = useState<Item[]>([]);
  const [novoItemConteudo, setNovoItemConteudo] = useState('');

  // --- CARREGAMENTO ---
  async function carregarListas() {
    try {
      setLoading(true);
      const dados = await listaService.buscarListas();
      setListas(dados);
    } catch (error) {
      console.error(error);
      alert('Erro ao carregar dados do banco.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarListas();
  }, []);

  // --- AÇÕES DE LISTA ---
  async function handleCriarLista(e: React.FormEvent) {
    e.preventDefault();
    if (!novoNomeLista.trim()) return;
    try {
      const novaLista = await listaService.criarLista(novoNomeLista);
      setListas([novaLista, ...listas]);
      setNovoNomeLista('');
      setEstaModalAberto(false);
    } catch (error) {
      alert('Erro ao criar lista');
    }
  }

  async function entrarNaLista(lista: Lista) {
    setListaSelecionada(lista);
    setLoading(true);
    try {
      const dados = await listaService.buscarItens(lista.id);
      setItens(dados || []);
    } catch (error) {
      alert("Erro ao carregar itens");
    } finally {
      setLoading(false);
    }
  }

  async function handleExcluirLista(e: React.MouseEvent, id: string) {
    e.stopPropagation(); // Evita entrar na lista ao clicar no botão de excluir
    if (!confirm("Excluir esta lista e todos os itens dela?")) return;
    try {
      await listaService.excluirLista(id);
      setListas(listas.filter(l => l.id !== id));
    } catch (error) {
      alert("Erro ao excluir lista");
    }
  }

  // --- AÇÕES DE ITENS ---
  async function handleAdicionarItem(e: React.FormEvent) {
    e.preventDefault();
    if (!novoItemConteudo.trim() || !listaSelecionada) return;
    try {
      const novoItem = await listaService.criarItem(listaSelecionada.id, novoItemConteudo);
      setItens([...itens, novoItem]);
      setNovoItemConteudo('');
    } catch (error) {
      alert("Erro ao adicionar item");
    }
  }

  async function handleAlternarItem(id: string, statusAtual: boolean) {
    try {
      await listaService.alternarItem(id, !statusAtual);
      setItens(itens.map(item =>
        item.id === id ? { ...item, completado: !statusAtual } : item
      ));
    } catch (error) {
      alert("Erro ao atualizar item");
    }
  }

  async function handleExcluirItem(id: string) {
    if (!confirm("Apagar este item?")) return;
    try {
      await listaService.excluirItem(id);
      setItens(itens.filter(item => item.id !== id));
    } catch (error) {
      alert("Erro ao excluir item");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">

        {/* CABEÇALHO */}
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {listaSelecionada ? (
              <button onClick={() => setListaSelecionada(null)} className="p-2 hover:bg-gray-200 rounded-full">
                <ChevronLeft size={28} className="text-gray-600" />
              </button>
            ) : (
              <ListChecks className="text-blue-600" size={32} />
            )}
            <h1 className="text-2xl font-bold text-gray-800">
              {listaSelecionada ? listaSelecionada.nome : "Minhas Listas"}
            </h1>
          </div>
          {!listaSelecionada && (
            <button onClick={() => setEstaModalAberto(true)} className="bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-full shadow-lg transition-transform active:scale-95">
              <Plus size={24} />
            </button>
          )}
        </header>

        <main>
          {loading ? (
            <div className="flex flex-col items-center justify-center p-12">
              <Loader2 className="animate-spin text-blue-500 mb-2" size={32} />
              <p className="text-gray-500">Carregando...</p>
            </div>
          ) : listaSelecionada ? (
            /* VISÃO DE ITENS */
            <div className="space-y-4">
              <form onSubmit={handleAdicionarItem} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Novo item..."
                  className="flex-1 p-3 rounded-lg border-2 border-gray-200 focus:border-blue-500 outline-none"
                  value={novoItemConteudo}
                  onChange={(e) => setNovoItemConteudo(e.target.value)}
                />
                <button type="submit" className="bg-blue-600 text-white px-6 rounded-lg font-bold">Add</button>
              </form>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {itens.length === 0 ? (
                  <p className="p-8 text-center text-gray-400 italic">Nenhum item.</p>
                ) : (
                  itens.map(item => (
                    <div key={item.id} className="p-4 border-b last:border-0 flex items-center justify-between group">
                      <div className="flex items-center gap-3 flex-1 cursor-pointer" onClick={() => handleAlternarItem(item.id, item.completado)}>
                        <div className={`w-6 h-6 border-2 rounded flex items-center justify-center transition-colors ${item.completado ? 'bg-green-500 border-green-500' : 'border-gray-300'}`}>
                          {item.completado && <span className="text-white text-xs">✓</span>}
                        </div>
                        <span className={`text-gray-700 ${item.completado ? 'line-through text-gray-400' : ''}`}>{item.conteudo}</span>
                      </div>
                      <button onClick={() => handleExcluirItem(item.id)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all p-2">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : (
            /* VISÃO DE LISTAS */
            <div className="grid gap-4">
              {listas.length === 0 ? (
                <div className="text-center p-12 bg-white rounded-xl border-2 border-dashed border-gray-300">
                  <p className="text-gray-500">Nenhuma lista criada.</p>
                </div>
              ) : (
                listas.map((lista) => (
                  <div key={lista.id} onClick={() => entrarNaLista(lista)} className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 hover:border-blue-400 transition-all cursor-pointer group flex justify-between items-center">
                    <div>
                      <h2 className="font-bold text-gray-700 group-hover:text-blue-600 transition-colors text-lg">{lista.nome}</h2>
                      <p className="text-xs text-gray-400 mt-1">Criada em: {new Date(lista.created_at).toLocaleDateString()}</p>
                    </div>
                    <button onClick={(e) => handleExcluirLista(e, lista.id)} className="text-gray-300 hover:text-red-500 p-2 transition-colors">
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </main>

        {/* MODAL NOVA LISTA */}
        {estaModalAberto && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
              <h3 className="text-xl font-bold mb-4">Nova Lista</h3>
              <form onSubmit={handleCriarLista}>
                <input autoFocus type="text" placeholder="Nome da lista..." className="w-full border-2 border-gray-100 bg-gray-50 rounded-xl p-4 mb-6 outline-none" value={novoNomeLista} onChange={(e) => setNovoNomeLista(e.target.value)} />
                <div className="flex gap-3 justify-end">
                  <button type="button" onClick={() => setEstaModalAberto(false)} className="px-6 py-2 text-gray-500">Cancelar</button>
                  <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold">Criar</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;