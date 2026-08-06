import { BadRequestException, Injectable } from '@nestjs/common';

/**
 * Shape of the `/api/hello` response. The backend owns this contract; the
 * frontend consumes the same shape (see frontend/src/app/page.tsx).
 */
export interface HelloResponse {
  message: string;
}

const DISCOUNTS: Record<string, number> = {
  SAVE10: 10,
  SAVE20: 20,
  STUDENT: 50,
};

export interface DiscountResponse {
  original: number;
  final: number;
  code: string;
}

@Injectable()
export class AppService {
  getHello(): HelloResponse {
    return {
      message:
        'The backend is awake, caffeinated, and mildly suspicious of the frontend ☕',
    };
  }

  applyDiscount(price: string, code: string): DiscountResponse {
    const original = Number(price);
    if (price === undefined || price === '' || Number.isNaN(original)) {
      throw new BadRequestException('price must be a valid number');
    }

    const pct = DISCOUNTS[code];
    if (pct === undefined) {
      throw new BadRequestException(`unknown coupon code: ${code}`);
    }

    const final = original - (original * pct) / 100;

    return { original, final, code };
  }
}
