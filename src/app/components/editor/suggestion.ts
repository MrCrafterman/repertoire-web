const MentionChords = ['A', 'B', 'C', 'D'];

let component: HTMLDivElement = document.createElement('div');

const Suggestion = {
  items: ({ query }: { query: string }) => {
    return MentionChords.filter(i => i.toLowerCase().startsWith(query.toLowerCase()));
  },
  render: () => {
    return {
      onStart: (props: any) => {
        component.className = 'p-2 shadow rounded bg-white';
        component.style.position = 'absolute';
        component.style.zIndex = '9999';
        component.id = 'tiptap-suggestion-list';

        // pintar items iniciales
        // updateList(component, props.items, props.range);

        // posicionar
        if (props.clientRect) {
          const rect = props.clientRect();
          if (rect) {
            component.style.left = rect.left + 'px';
            component.style.top = rect.bottom + 'px';
          }
        }

        document.body.appendChild(component);
      }
    }
  }
}
