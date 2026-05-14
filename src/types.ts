export type Role = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';

export interface User {
  uid: string;
  email: string;
  role: Role;
  displayName: string;
}

export interface Student {
  id: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: 'M' | 'F';
  birthCertUrl?: string;
  class: string;
  createdAt: string;
}

export interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  subjectId: string;
}

export interface Subject {
  id: string;
  name: string;
  coefficient: number;
}

export interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  type: 'DEVOIR' | 'COMPOSITION' | 'EXAMEN';
  value: number;
  term: string;
  date: string;
}

export interface Attendance {
  id: string;
  studentId: string;
  date: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE';
  reason?: string;
}

export const CLASSES = [
  "PETITE SECTION",
  "MOYENNE SECTION",
  "GRANDE SECTION",
  "JARDIN",
  "CI",
  "CP",
  "CE1",
  "CE2",
  "CM1",
  "CM2"
];

export const GRADE_TYPES = ["DEVOIR", "COMPOSITION", "EXAMEN"];
