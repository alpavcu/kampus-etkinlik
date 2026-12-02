import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/database.js';

const PORT = process.env.PORT || 3000;
const jwtSecret = process.env.JWT_SECRET?.trim();
const jwtExpiresIn = process.env.JWT_EXPIRES_IN?.trim();

if (!jwtSecret) {
  console.error('Yapılandırma hatası: JWT_SECRET tanımlı değil veya boş');
  process.exit(1);
}

if (
  !jwtExpiresIn ||
  !/^(\d+|\d+(\.\d+)?\s*(ms|s|m|h|d|w|y|secs?|seconds?|mins?|minutes?|hrs?|hours?|days?|wks?|weeks?|yrs?|years?))$/i.test(
    jwtExpiresIn
  )
) {
  console.error('Yapılandırma hatası: JWT_EXPIRES_IN eksik veya geçersiz');
  process.exit(1);
}

try {
  await connectDatabase();
  app.listen(PORT, () => {
    console.log(`API: http://localhost:${PORT}`);
  });
} catch (err) {
  console.error('Sunucu başlatılamadı:', err.message);
  process.exit(1);
}
