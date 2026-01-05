import React, { useState, useRef, useEffect } from 'react';


export interface  UsageComponentProps {
    usageObject:JSON;
}

interface Usage {
    name:string,
    cost:string,
    count:string,
    unit:string,
}

export function UsageComponent (props:UsageComponentProps){
  const [dclass, setDclass] = useState('poper d-none');
  const [isOpen, setIsOpen] = useState(false);

console.log(props.usageObject);
 const usages:Usage[] = Object.keys(props.usageObject).map(key => {
    //console.log(key);
    if(!(key=="total")){
    return{
            name: key,
            cost:JSON.parse(JSON.stringify(props.usageObject))[key].cost,
            count:JSON.parse(JSON.stringify(props.usageObject))[key].count,
            unit:JSON.parse(JSON.stringify(props.usageObject))[key].unit,
        }
    }else{
      return{
            name: key,
            cost:"",
            count:"",
            unit:JSON.parse(JSON.stringify(props.usageObject))[key],
        }
    }
 }
  );
  //console.log(usages);

  const handleClick = (e:React.MouseEvent<HTMLButtonElement>) => {
    if(isOpen){
      setDclass('poper d-none');
      setIsOpen(false);
    }
    else{
      setDclass('poper');
      setIsOpen(true);
    }

  }
 
  return (
    
    <div >
        <button onClick={handleClick}>usage</button>
        <table className={dclass}>
            <thead>
            <tr>
              <th scope="col">Resource</th>
              <th scope="col">Unit</th>
              <th scope="col">Count</th>
              <th scope="col">Cost</th>
            </tr>
          </thead>
          <tbody>
            
          
          </tbody>
            {usages.map((data:Usage,index:number)=> (
              <tr>
              <th key={index} scope="row">{data.name}</th>
              <td>{data.unit}</td>
              <td>{data.count}</td>
              <td>{data.cost}</td>
            </tr>
            ))}
            
        </table>
      
    </div>
  );
}
