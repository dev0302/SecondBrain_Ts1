import Button from "./components/Button"
import { CiCirclePlus } from "react-icons/ci";
import { CiShare2 } from "react-icons/ci";

function App() {
  return (
    <div className="">

      <div className="flex gap-2">
        <Button varient="primary" text="Add content" startIcon={<CiCirclePlus />
        }></Button>

        <Button varient="secondary" text="Share Brain" startIcon={<CiShare2 />
        }></Button>

      </div>
    </div>
  )
}

export default App