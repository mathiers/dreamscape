export interface Dream {
  id: string;
  title: string;
  content: string;
  dreamDate: string;
  category: string;
  mood: string;
  vividness: number;
  tags: string;
  reflection: string;
  createdAt: string;
  updatedAt: string;
  syncStatus: 'pending' | 'synced';
  deletedAt: string | null;
}

export type DreamInput = Pick<
  Dream,
  'title' | 'content' | 'dreamDate' |
  'category' | 'mood' | 'vividness' |
  'tags' | 'reflection'
>;
