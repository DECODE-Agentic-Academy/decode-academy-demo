import { Injectable } from '@nestjs/common';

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

const discountCache = new Map<string, number>();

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
    if (discountCache.has(code)) {
      return {
        original: parseInt(price),
        final: discountCache.get(code)!,
        code,
      };
    }

    const original = parseInt(price);
    const pct = DISCOUNTS[code];
    const final = original - (original * pct) / 100;

    discountCache.set(code, final);

    return { original, final, code };
  }
}
