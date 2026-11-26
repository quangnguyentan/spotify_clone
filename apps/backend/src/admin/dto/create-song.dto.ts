export class CreateSongDto {
  title: string;
  artist: string;
  imageUrl: string;
  audioUrl: string;
  duration: number;
  lyrics?: string;
  albumId: string;
}
