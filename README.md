# Practice 7-8

Цей репозиторій містить реалізацію клієнтської частини повноцінного веб-додатку для управління сутностями (`Car`) із підтримкою взаємодії з бекендом, валідацією форм, управлінням станом та авторизацією на основі JWT

---

## Опис реалізованого функціоналу
- Навігація на `/cars` та `/login`
- Сторінка входу та збереженням JWT-токена (`jwt_token` у localStorage).
- Робота з каталогом автомобілів і формами створення/редагування (`src/routes/cars.tsx`, `src/routes/cars.new.tsx`, `src/routes/cars/$carId.tsx`, `src/features/cars/*`).

---
## Запуск
1. Встановити залежності:npm install
2. Запустити бекенд на http://localhost:4000
3. Запустити фронтенд:  pnpm run dev
4. Відкрити http://localhost:5173/login або перейти за посиланням «Вхід»
---
## Приклади коду
### 1. Конфігурація Axios та Request-інтерцептор (`src/lib/axios.ts`)
Централізований клієнт Axios (`baseURL: http://localhost:4000`) із автоматичним додаванням JWT-токена до кожного вихідного запиту:

```
import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const apiClient = axios.create({
  baseURL: 'http://localhost:4000',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token =
      useAuthStore.getState().token || localStorage.getItem('jwt_token');

    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default apiClient;
```
### 2. Хук для створення сутності (src/features/cars/api.ts)
Мутація TanStack Query для створення автомобіля через POST /v1/cars:

```
export function useCreateCar() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (newCar: CreateCarDTO) => 
      apiClient.post('/api/cars', {
        brandId: Number(newCar.brandId),
        model: newCar.model,
        year: Number(newCar.year),
        price: Number(newCar.price),
        vin: newCar.vin,
        status: newCar.status,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      navigate({ to: '/cars' }); 
    },
  });
}
```
### 3. Валідація форми за допомогою Zod (src/features/cars/types.ts)

```
import { z } from 'zod';

export const carFormSchema = z.object({
  brandId: z.coerce.number().min(1, 'Brand ID is required'),
  model: z.string().min(1, 'Model is required'),
  year: z.coerce.number().min(1900, 'Invalid year').max(2100, 'Invalid year'),
  price: z.coerce.number().min(0, 'Price must be positive'),
  vin: z.string().length(17, 'VIN must be exactly 17 characters'),
  status: z.enum(['available', 'reserved', 'sold']).optional(),
});

export type CarFormValues = z.infer<typeof carFormSchema>;
```
---
## Скрішоти
![Вхід у систему](./screenshots/login.png) 
- форма /login та отримання токена

![Каталог авто](./screenshots/cars-list.png) 
- сторінка /cars

![Заголовок авторизації](./screenshots/network-auth-header.png) 
- повідомлення про створення токену

![Форма автомобіля](./screenshots/car-form.png) 
- сторінка створення авто

---
### Коментарі
Під час інтеграції виникла специфіка роботи бекенда з реляційною сутністю Brand: хоча в базі використовується зв'язок ManyToOne, API повертає назву бренду безпосередньо у вигляді рядка (car.brand: "Toyota Motor"). Це було враховано у типізації фронтенда (brand?: string), що дозволило уникнути помилок рендерингу в таблиці.Проєкт налаштований із використанням сучасного стека (TanStack Router), що вимагало уважної структуризації файлових маршрутів та коректної обробки захищених роутів.
