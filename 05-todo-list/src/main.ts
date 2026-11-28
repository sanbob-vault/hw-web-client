import './style.css';

interface Task {
    id: string;
    text: string;
    completed: boolean;
}

interface Elements {
    form: HTMLFormElement;
    input: HTMLInputElement;
    list: HTMLUListElement;
    template: HTMLTemplateElement;
}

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

    // Задачи
    let tasks: Task[] = [];

    // Основные элементы страницы
    const elements: Elements = {
        form: getElement<HTMLFormElement>('[data-js-todo-form]'),
        input: getElement<HTMLInputElement>('[data-js-todo-input]'),
        list: getElement<HTMLUListElement>('[data-js-todo-list]'),
        template: getElement<HTMLTemplateElement>('[data-js-task-template]')
    };
    
    function render(): void {
        elements.list.innerHTML = '';
        
        // Виртуальный элемент, в который собираем все задачи для отрисовки
        const fragment = document.createDocumentFragment();

        tasks.forEach((task: Task) => {

                const clone = elements.template.content.cloneNode(true) as DocumentFragment;
                const taskItem = getElement<HTMLLIElement>('[data-js-task]', clone);
                
                taskItem.dataset.id = task.id;

                const taskText = getElement<HTMLElement>('[data-js-task-text]', taskItem);
                const taskCheckbox = getElement<HTMLInputElement>('[data-js-task-checkbox]', taskItem);
                taskText.textContent = task.text;
                taskCheckbox.checked = task.completed;

                fragment.appendChild(clone);
        });
        // Отрисовываем разом
        elements.list.appendChild(fragment);
    }

    elements.form.addEventListener('submit', (event: SubmitEvent) => {
            event.preventDefault();
            
            const newTaskText = elements.input.value.trim();
            if (!newTaskText) return;

            const newTaskItem: Task = {
                id: crypto.randomUUID(),
                text: newTaskText,
                completed: false
            }
            tasks.push(newTaskItem);

            elements.input.value = '';
    
            render();
    });

    elements.list.addEventListener('click', (event: MouseEvent) => {
        if (!(event.target instanceof HTMLElement)) return;

        const deleteButton = event.target.closest('[data-js-task-delete]');
        if (!deleteButton) return;

        const taskItem = deleteButton.closest<HTMLLIElement>('[data-js-task]');
        const taskId = taskItem?.dataset.id;
        if (!taskId) return;
        
        tasks = tasks.filter((task) => task.id !== taskId);
        render();
    });
    
    elements.list.addEventListener('change', (event: Event) => {
        if (!(event.target instanceof HTMLInputElement)) return;
        
        if (!event.target.matches('[data-js-task-checkbox]')) return;
        
        const taskItem = event.target.closest<HTMLLIElement>('[data-js-task]');
        const taskId = taskItem?.dataset.id;
        if (!taskId) return;

        const targetTask = tasks.find((task) => task.id === taskId);
        if (!targetTask) return;

        targetTask.completed = event.target.checked;
        render();
    });


    render();
}


main();
