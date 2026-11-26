import { Injectable } from '@nestjs/common';
import { CreateAlbumDto } from './dto/create-album.dto';
import { UpdateAlbumDto } from './dto/update-album.dto';
import { Model, Types } from 'mongoose';
import { Album } from './entities/album.entity';
import { InjectModel } from '@nestjs/mongoose';
import { Song } from '../song/entities/song.entity';

@Injectable()
export class AlbumService {
  constructor(
    @InjectModel(Album.name) private readonly albumModel: Model<Album>,
    @InjectModel(Song.name) private readonly songModel: Model<Song>,
  ) {}
  async getAllAlbums() {
    return this.albumModel.find();
  }
  async getAlbumById(id: string) {
    const album = await this.albumModel.findById(id);
    if (!album) {
      return null;
    }

    const albumObjectId = new Types.ObjectId(id);
    const songs = await this.songModel.collection
      .find({
        $or: [{ albumId: albumObjectId }, { albumId: id }],
      })
      .sort({ createdAt: 1 });
    return { ...album.toObject(), songs: await songs.toArray() };
  }
}
