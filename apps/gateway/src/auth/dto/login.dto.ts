export class LoginDto {
  access_token: string;
  refresh_token: string;
  expires_at: string;
  user: {
    // MongoID
    id: string;
    username: string;
    createdAt: Date;
    updatedAt: Date;
  };
}
