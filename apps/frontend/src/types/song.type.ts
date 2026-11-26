export interface Song {
  _id: string;
  title: string;
  artist: string;
  albumId: string | null;
  imageUrl: string;
  audioUrl: string;
  duration: number;
  lyrics?: string;
  createdAt: string;
  updatedAt: string;
}
