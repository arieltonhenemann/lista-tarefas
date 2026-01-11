import { supabase } from "../lib/supabase";
import type { Lista, Item } from "../types"; // Adicionamos a palavra 'type' aqui

export const listaService = {
  // Função para buscar todas as listas do banco
  async buscarListas() {
    const { data, error } = await supabase
      .from("listas")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as Lista[];
  },

  // Função para criar uma nova lista (ex: Supermercado)
  async criarLista(nome: string) {
    const { data, error } = await supabase
      .from("listas")
      .insert([{ nome }])
      .select()
      .single();

    if (error) throw error;
    return data as Lista;
  },

  // função para buscar os itens de uma lista específica
  async buscarItens(listaId: string) {
    const { data, error } = await supabase
      .from("itens")
      .select("*")
      .eq("lista_id", listaId)
      .order("created_at", { ascending: true });

    if (error) throw error;
    return data as Item[];
  },

  // função para criar um novo item em uma lista específica
  async criarItem(listaId: string, conteudo: string) {
    const { data, error } = await supabase
      .from("itens")
      .insert([{ lista_id: listaId, conteudo }])
      .select()
      .single();

    if (error) throw error;
    return data as Item;
  },

  // função para alternar o status de completado de um item
  async alternarItem(id: string, completado: boolean) {
    const { error } = await supabase
      .from("itens")
      .update({ completado })
      .eq("id", id);

    if (error) throw error;
  },

  // função para excluir um item ou uma lista

  async excluirItem(id: string) {
    const { error } = await supabase.from("itens").delete().eq("id", id);

    if (error) throw error;
  },

  // função para excluir uma lista
  async excluirLista(id: string) {
    const { error } = await supabase.from("listas").delete().eq("id", id);

    if (error) throw error;
  },
};
