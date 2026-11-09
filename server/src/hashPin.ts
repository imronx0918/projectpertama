import { hashPin } from './pin';

const pin = process.argv[2] ?? '';
if (!/^\d{6}$/.test(pin)) {
  console.error('Pemakaian: npm run hash-pin -- 123456   (PIN 6 digit)');
  process.exit(1);
}
console.log(hashPin(pin));
