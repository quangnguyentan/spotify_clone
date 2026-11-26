import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from 'src/user/entities/user.entity';
import { Model } from 'mongoose';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
  ) {}

  async callbackAuth(clerkId: string, dto: CreateAuthDto): Promise<User> {
    const fullName = dto.fullName?.trim();
    const imageUrl = dto.imageUrl?.trim();
    if (!fullName || !imageUrl) {
      throw new BadRequestException(
        'A user name and profile image are required.',
      );
    }

    return this.userModel.findOneAndUpdate(
      { clerkId },
      {
        $set: { fullName, imageUrl },
        $setOnInsert: { clerkId },
      },
      { new: true, upsert: true, runValidators: true },
    );
  }

  create(createAuthDto: CreateAuthDto) {
    return 'This action adds a new auth';
  }

  findAll() {
    return `This action returns all auth`;
  }

  async findOne(id: number) {
    return `This action returns a #${id} auth`;
  }

  update(id: number, updateAuthDto: UpdateAuthDto) {
    return `This action updates a #${id} auth`;
  }

  remove(id: number) {
    return `This action removes a #${id} auth`;
  }
}
