import { Editor } from "primereact/editor";
import React from "react";
import type { TypeTextEditorProps } from "../../../../types/utility-types/InputTypes";


const TextEditor: React.FC<TypeTextEditorProps> = ({
  editorLabel,
  textInputHeight,
  eventValue,
  eventHandler,
}) => {
  return (
    <div className="mt-2">
      <label
        htmlFor={editorLabel}
        className="block mb-2 text-sm font-medium text-gray-600"
      >
        {editorLabel}
      </label>
      <div className="card">
        <Editor
          id={editorLabel}
          className="bg-white border border-gray-50 text-gray-600"
          value={eventValue}
          onTextChange={(e) => eventHandler(e.htmlValue as string)}
          style={{ height: `${textInputHeight}` }}
        />
      </div>
    </div>
  );
};

export default TextEditor;
