// src/types/index.ts

export interface Lista {
  id: string;
  nome: string;
  created_at: string;
  user_id?: string; // O ponto de interrogação indica que pode ser vazio
}

export interface Item {
  id: string;
  conteudo: string;
  completado: boolean;
  lista_id: string;
  created_at: string;
}
