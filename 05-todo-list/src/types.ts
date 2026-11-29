
// Задача
export interface Task {
    id: string;
    text: string;
    completed: boolean;
}

// Меню редактирования / создания задач
export type EditorState =
    | { mode: 'hidden' }
    | { mode: 'creating' }
    | { mode: 'editing'; taskId: string }

// Состояние приложения
export interface AppState {
    tasks: Task[];
    editorState: EditorState;
}

// Элементы, которые собираются из html один раз при запуске скрипта
export interface Elements {
    // Список и кнопка для создания задач
    list: HTMLUListElement;
    createBtn: HTMLButtonElement;
    // Карточка для изменения / создания новых элементов
    editor: HTMLElement;
    form: HTMLFormElement;
    input: HTMLInputElement;
    cancelBtn: HTMLButtonElement;
    // Шаблон задачи
    template: HTMLTemplateElement;
}