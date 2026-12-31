export type UserRole = 'guru' | 'siswa';

export type DomainType = 'literasi_membaca' | 'numerasi';

export type BloomLevel = 'C1' | 'C2' | 'C3';

export type DifficultyLevel = 'mudah' | 'sedang' | 'sulit';

export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export type QuestionPool = 'asesmen' | 'latihan' | 'posttest';

export type AssessmentType = 'diagnostik' | 'posttest';

export type PublishStatus = 'draft' | 'published';

export type DiagramPreset =
  | 'none'
  | 'dual_lan'
  | 'subnet_gateway'
  | 'triangle_static'
  | 'dynamic_ospf'
  | 'dual_subnet_photo';

export interface StimulusTable {
  title?: string;
  headers: string[];
  rows: string[][];
}

export interface User {
  id: string;
  name: string;
  username: string;
  nis_nisn: string | null;
  class_name: string | null;
  password_hash: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  nip?: string | null;
  email?: string | null;
  phone?: string | null;
  school_name?: string | null;
  subject?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
}

export interface LearningObjective {
  id: string;
  element: string;
  cp_description: string;
  tp_code: string;
  tp_description: string;
}

export interface Indicator {
  id: string;
  learning_objective_id: string;
  code: string;
  description: string;
  domain: DomainType;
  cognitive_process: string;
  mastery_threshold: number;
}

export interface Question {
  id: string;
  indicator_id: string;
  stimulus_text: string;
  stimulus_table?: StimulusTable;
  stimulus_diagram?: DiagramPreset;
  stimulus_image?: string | null;
  question_text: string;
  options: Partial<Record<OptionKey, string>>;
  correct_option: OptionKey;
  explanation: string;
  bloom_level: BloomLevel;
  difficulty: DifficultyLevel;
  pool: QuestionPool;
  is_archived: boolean;
}

export interface Assessment {
  id: string;
  title: string;
  type: AssessmentType;
  instructions: string;
  start_at: string;
  end_at: string;
  status: PublishStatus;
  duration_minutes: number;
}

export interface AssessmentQuestion {
  id: string;
  assessment_id: string;
  question_id: string;
  order_number: number;
  is_paired_ngain: boolean;
}

export interface AssessmentAttempt {
  id: string;
  assessment_id: string;
  user_id: string;
  started_at: string;
  submitted_at: string | null;
  total_score: number;
  literacy_score: number;
  numeracy_score: number;
  status: 'in_progress' | 'submitted';
  draft_answers?: Record<string, OptionKey>;
}

export interface AssessmentAnswer {
  id: string;
  attempt_id: string;
  question_id: string;
  selected_option: OptionKey | null;
  is_correct: boolean;
}

export interface IndicatorResult {
  id: string;
  attempt_id: string;
  indicator_id: string;
  correct_count: number;
  total_count: number;
  score: number;
  is_mastered: boolean;
}

export type CognitiveLevelOrder = 'knowing' | 'applying';

export interface Mission {
  id: string;
  indicator_id: string;
  title: string;
  description: string;
  scenario: string;
  cognitive_level: 'knowing' | 'applying' | 'bertahap';
  level_order: number;
  status: PublishStatus;
  points_reward: number;
}

export interface MissionQuestion {
  id: string;
  mission_id: string;
  question_id: string;
  order_number: number;
  step_level: CognitiveLevelOrder;
}

export interface MissionAttempt {
  id: string;
  mission_id: string;
  user_id: string;
  score: number;
  points_earned: number;
  status: 'in_progress' | 'completed';
  started_at: string;
  completed_at: string | null;
}

export interface MissionAnswer {
  id: string;
  mission_attempt_id: string;
  question_id: string;
  selected_option: OptionKey;
  is_correct: boolean;
  answered_at: string;
}

export interface AppDatabase {
  version: number;
  users: User[];
  learning_objectives: LearningObjective[];
  indicators: Indicator[];
  questions: Question[];
  assessments: Assessment[];
  assessment_questions: AssessmentQuestion[];
  assessment_attempts: AssessmentAttempt[];
  assessment_answers: AssessmentAnswer[];
  indicator_results: IndicatorResult[];
  missions: Mission[];
  mission_questions: MissionQuestion[];
  mission_attempts: MissionAttempt[];
  mission_answers: MissionAnswer[];
}

export type GuruRoute =
  | 'dashboard'
  | 'siswa'
  | 'kurikulum'
  | 'bank_soal'
  | 'asesmen'
  | 'posttest'
  | 'misi'
  | 'laporan'
  | 'profil';

export type SiswaRoute =
  | 'dashboard'
  | 'asesmen_runner'
  | 'posttest'
  | 'hasil'
  | 'misi_list'
  | 'misi_runner'
  | 'progres';

export type ToastType = 'success' | 'warning' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}
