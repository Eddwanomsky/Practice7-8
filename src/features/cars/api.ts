import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import apiClient from '../../lib/axios';
import { Car, CreateCarDTO } from './types'; 

const getCars = async (): Promise<Car[]> => {
  const response = await apiClient.get('/api/cars'); 
  return response.data;
};

const getCarById = async (id: string): Promise<Car> => {
  const response = await apiClient.get(`/api/cars/${id}`);
  return response.data;
};


export const createCar = async (data: CreateCarDTO) => {
  const response = await apiClient.post('/api/cars', {
    brand_id: data.brandId,
    model: data.model,
    year: Number(data.year),
    price: Number(data.price),
    vin: data.vin,
  });
  return response.data;
};
const updateCar = async ({ id, data }: { id: string | number; data: any }): Promise<Car> => {
  const response = await apiClient.put(`/api/cars/${id}`, {
    brandId: Number(data.brandId),
    model: data.model,
    year: Number(data.year),
    price: Number(data.price),
    vin: data.vin,
    status: data.status,
  });
  return response.data;
};

const deleteCar = async (id: string) => {
  await apiClient.delete(`/api/cars/${id}`);
};

// Хуки
export const useCars = () => useQuery<Car[]>({ queryKey: ['cars'], queryFn: getCars });

export const useCar = (id: string) => useQuery<Car>({ queryKey: ['cars', id], queryFn: () => getCarById(id) });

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

export const useUpdateCar = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: updateCar,
    onSuccess: (updatedCar) => {
      queryClient.invalidateQueries({ queryKey: ['cars'] });
      queryClient.setQueryData(['cars', updatedCar.id], updatedCar);
      navigate({ to: '/cars' }); 
    },
  });
};

export const useDeleteCar = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteCar,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cars'] });
    },
  });
};