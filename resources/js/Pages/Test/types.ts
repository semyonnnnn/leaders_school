import {Test, PageProps} from "@/types";

export interface Material {
    id: number;
    title: string;
}

export interface EditProps extends PageProps {
    test: Test;
    materials?: Material[];
}

export interface AnswerOption {
    id: string;
    text: string;
    isCorrect: boolean;
}

export interface QuestionItem {
    id: string;
    text: string;
    value: number;
    options: AnswerOption[];
}

export interface Material {
    id: number;
    title: string;
}

export interface TestFormData {
    title: string;
    description: string;
    questions: QuestionItem[];
    material_ids: number[];
}