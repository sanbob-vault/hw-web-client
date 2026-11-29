
// Задача
export interface Task {
    id: string;
    text: string;
    completed: boolean;
    highPriority: boolean;
}

// Меню редактирования / создания задач
export type EditorState =
    | { mode: 'closed' }
    | { mode: 'create' }
    | { mode: 'edit'; taskId: string }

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
    priorityInput: HTMLInputElement;
    cancelBtn: HTMLButtonElement;
    editorTextWhen: NodeListOf<HTMLElement>;
    // Шаблон задачи
    template: HTMLTemplateElement;
}