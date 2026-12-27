'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ApplicationForm = {
  fullName: string;
  phone: string;
  email: string;
  state: string;
  district: string;
  qualification: string;
  experience: string;
  fieldArea: string;
  otherField: string;
};

const initialForm: ApplicationForm = {
  fullName: '', phone: '', email: '', state: '', district: '',
  qualification: '', experience: '', fieldArea: '', otherField: '',
};

type Store = {
  form: ApplicationForm;
  setField: <K extends keyof ApplicationForm>(field: K, value: ApplicationForm[K]) => void;
  resetForm: () => void;
};

export const useApplicationStore = create<Store>()(
  persist(
    (set) => ({
      form: initialForm,
      setField: (field, value) => set((state) => ({
        form: { ...state.form, [field]: value },
      })),
      resetForm: () => set({ form: initialForm }),
    }),
    { name: 'advisor-application-draft' },
  ),
);
