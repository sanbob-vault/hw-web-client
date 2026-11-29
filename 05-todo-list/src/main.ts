import './style.css';
import type { AppState, Task, Elements } from './types';

// Типизированное получение элемента по селектору
function getElement<T extends HTMLElement>(
    selector: string,
    parent: ParentNode = document
): T {
    const element = parent.querySelector<T>(selector);

    if (!element) {
        throw new Error(`Не найден элемент: ${selector}`);
    }

    return element;
}

function main(): void {

    const state: AppState = {
        tasks: [],
        editorState: {mode: 'closed'},
    };

    const elements: Elements = {
        // Карточка для изменения / создания новых элементов
        list: getElement<HTMLUListElement>('[data-js-todo-list]'),
        createBtn: getElement<HTMLButtonElement>('[data-js-todo-create]'),

        editor: getElement<HTMLElement>('[data-js-editor]'),
        form: getElement<HTMLFormElement>('[data-js-editor-form]'),
        input: getElement<HTMLInputElement>('[data-js-editor-input]'),
        priorityInput: getElement<HTMLInputElement>('[data-js-editor-priority]'),
        cancelBtn: getElement<HTMLButtonElement>('[data-js-editor-cancel]'),
        editorTextWhen: document.querySelectorAll<HTMLElement>('[data-js-editor-text-when]'),
        // Список и шаблон задачи
        template: getElement<HTMLTemplateElement>('[data-js-task-template]')
    };
    
    function renderList(): void {
        elements.list.innerHTML = '';
        // Виртуальный элемент, в который собираем все задачи для отрисовки
        const fragment = document.createDocumentFragment();

        state.tasks.forEach((task: Task) => {

                const clone = elements.template.content.cloneNode(true) as DocumentFragment;
                const taskItem = getElement<HTMLLIElement>('[data-js-task]', clone);
                
                taskItem.dataset.id = task.id;

                const taskText = getElement<HTMLElement>('[data-js-task-text]', taskItem);
                const taskCheckbox = getElement<HTMLInputElement>('[data-js-task-checkbox]', taskItem);
                const taskPriority = getElement<HTMLElement>('[data-js-task-priority]', taskItem);

                taskText.textContent = task.text;
                taskCheckbox.checked = task.completed;
                taskPriority.hidden = !task.highPriority;

                fragment.appendChild(clone);
        });
        // Отрисовываем разом
        elements.list.appendChild(fragment);
    }

    function renderEditor(): void {
        switch (state.editorState.mode) {
            case 'closed':
                elements.editor.hidden = true;
                elements.input.value = '';
                elements.priorityInput.checked = false;
                break;
                
            case 'create':
                elements.editor.hidden = false;
                elements.editorTextWhen.forEach((element) => {
                    element.hidden = element.dataset.jsEditorTextWhen !== 'create';
                });

                elements.input.value = '';
                elements.priorityInput.checked = false;
                elements.input.focus();
                break;
                
            case 'edit':
                const editTaskId = state.editorState.taskId;
                const task = state.tasks.find((task) => task.id === editTaskId);
                if (!task) {state.editorState = {mode: 'closed'}; return renderEditor();}

                elements.editor.hidden = false;
                elements.editorTextWhen.forEach((element) => {
                    element.hidden = element.dataset.jsEditorTextWhen !== 'edit';
                });

                elements.input.value = task.text;
                elements.priorityInput.checked = task.highPriority;
                elements.input.focus();
                break;
        }
    }

    // Открытие меню создания задачи
    elements.createBtn.addEventListener('click', () => {
        state.editorState = {mode: 'create'};
        renderEditor();
    });

    // Закрытие меню создания / редактирования задачи
    elements.cancelBtn.addEventListener('click', () => {
        state.editorState = {mode: 'closed'};
        renderEditor();
    });

    // Открытие меню изменения задачи
    elements.list.addEventListener('click', (event: MouseEvent) => {
        if (!(event.target instanceof HTMLElement)) return;

        const editButton = event.target.closest('[data-js-task-edit]');
        if (!editButton) return;

        const taskItem = editButton.closest<HTMLLIElement>('[data-js-task]');
        const taskId = taskItem?.dataset.id;
        if (!taskId) return;
        
        state.editorState = {mode: 'edit', taskId: taskId};

        renderEditor();
    });
 
    // Удаление задачи
    elements.list.addEventListener('click', (event: MouseEvent) => {
        if (!(event.target instanceof HTMLElement)) return;

        const deleteButton = event.target.closest('[data-js-task-delete]');
        if (!deleteButton) return;

        const taskItem = deleteButton.closest<HTMLLIElement>('[data-js-task]');
        const taskId = taskItem?.dataset.id;
        if (!taskId) return;
        
        state.tasks = state.tasks.filter((task) => task.id !== taskId);

        if (state.editorState.mode === 'edit' && state.editorState.taskId === taskId)
        {
            state.editorState = {mode: 'closed'};
            renderEditor();
        }

        renderList();
    });

    // Отправка формы редактирования / создания задачи
    elements.form.addEventListener('submit', (event: SubmitEvent) => {
            event.preventDefault();
            
            switch (state.editorState.mode) {
                case 'closed':
                    return;

                case 'create':
                    const newTaskText = elements.input.value.trim();
                    if (!newTaskText) return;

                    const newTaskItem: Task = {
                        id: crypto.randomUUID(),
                        text: newTaskText,
                        completed: false,
                        highPriority: elements.priorityInput.checked,
                    }
                    state.tasks.push(newTaskItem);
                    break;
                    
                case 'edit':
                    const newText = elements.input.value.trim();
                    if (!newText) return;
                    
                    const editTaskId = state.editorState.taskId;
                    const task = state.tasks.find((task) => task.id === editTaskId);
                    if (!task) return;

                    task.text = newText;
                    task.highPriority = elements.priorityInput.checked;
                    
                    state.editorState = {mode: 'closed'};
                    break;
            }   

            renderList();
            renderEditor();
    });
    
    // Выполнение задачи
    elements.list.addEventListener('change', (event: Event) => {
        if (!(event.target instanceof HTMLInputElement)) return;
        
        if (!event.target.matches('[data-js-task-checkbox]')) return;
        
        const taskItem = event.target.closest<HTMLLIElement>('[data-js-task]');
        const taskId = taskItem?.dataset.id;
        if (!taskId) return;

        const targetTask = state.tasks.find((task) => task.id === taskId);
        if (!targetTask) return;

        targetTask.completed = event.target.checked;
    });

    // Первичная отрисовка
    renderList();
    renderEditor();
}


main();
