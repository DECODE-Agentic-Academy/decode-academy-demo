import { Injectable } from '@nestjs/common';

/**
 * Shape of the `/api/hello` response. The backend owns this contract; the
 * frontend consumes the same shape (see frontend/src/app/page.tsx).
 */
export interface HelloResponse {
  message: string;
}

@Injectable()
export class AppService {
  getHello(): HelloResponse {
    return {
      message:
        'Backend here. I woke up just for you, and now I go back to sleep 😴',
    };
  }
}
