import type { ReactElement } from "react";

interface ButtonProps {
    varient: "primary" | "secondary";
    text: string;
    startIcon?: ReactElement
    endIcon?: ReactElement
}

const varientClasses = {
    "primary": "bg-purple-600 text-white",
    "secondary": "bg-purple-200 text-purple-600",
};

const defaultStyle = "px-4 py-2 rounded-md font-normal flex items-center gap-2 justify-center"

// function Button(props: ButtonProps) -> destructing...
function Button({varient, text, startIcon}: ButtonProps) {
  return (

    // <button className={varient == "primary" ? "bg-purple-600" : "bg-purple-200"}>
    // </button> // not recomanded this type of ternary operator as if in case there are more varients then image the use of if else again and again.

    <button className={`${varientClasses[varient]} ${defaultStyle}`}>
        {startIcon}
        {text}
        <div className="flex items-center justify-center"></div>
    </button>
    

  )
}

export default Button