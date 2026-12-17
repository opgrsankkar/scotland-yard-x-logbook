import {fireEvent, render, screen} from '@testing-library/react';
import App from './App';

test('reads existing log, reveals a destination, records a double move, and undoes it without losing the previous entry', () => {
 const empty = {show:false,destination:'',ticket:'',is2x:false};
 const existing = {...empty,destination:'42',ticket:'Taxi'};
 localStorage.setItem('moves',JSON.stringify([existing,...Array.from({length:23},()=>({...empty}))]));
 localStorage.setItem('currentMove','1');
 const {container}=render(<App/>);
 const get=n=>screen.getByRole('button',{name:n,exact:true});
 fireEvent.mouseDown(get('Show Last'));
 expect(screen.getByText('42').parentElement).toHaveClass('show');
 fireEvent.mouseUp(get('Show Last'));
 expect(screen.getByText('42').parentElement).toHaveClass('hide');
 const go=(destination,ticket)=>{
   fireEvent.change(container.querySelector('#destination-input'),{target:{value:destination}});
   fireEvent.click(get(ticket));
 };
 fireEvent.click(get('Move'));
 go('58','Underground');
 expect(localStorage.getItem('currentMove')).toBe('2');
 fireEvent.click(get('Undo'));
 fireEvent.click(get('Double Move'));
 go('64','Bus');
 go('65','Black Ticket');
 expect(localStorage.getItem('currentMove')).toBe('3');
 expect(JSON.parse(localStorage.getItem('moves'))[1]).toMatchObject({destination:'64',ticket:'Bus',is2x:true});
 fireEvent.click(get('Undo'));
 expect(localStorage.getItem('currentMove')).toBe('1');
 expect(JSON.parse(localStorage.getItem('moves')).slice(0,3)).toEqual([existing,empty,empty]);
});
