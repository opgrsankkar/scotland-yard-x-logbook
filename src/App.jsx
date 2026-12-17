import logo from './logo.svg';
import './App.css';
import { useState, useRef } from 'react';

function ActionButton({ action, onButtonClick, onButtonPress, onButtonRelease }) {
    const actionText = action;
    return (
        <div>
            <button onClick={onButtonClick}>{actionText}</button>
        </div>
    );
}

function ShowButton({ action, onButtonPress, onButtonRelease }) {
    const actionText = action;
    return (
        <div>
            <button
                onMouseDown={onButtonPress}
                onMouseUp={onButtonRelease}
                onTouchStart={onButtonPress}
                onTouchEnd={onButtonRelease}
            >
                {actionText}
            </button>
        </div>
    );
}

function DestinationInputModal({ show, ticketTypes, focusDestinationInput, onModalSubmit, onModalDismiss }) {
    const [destination, setDestination] = useState(0);
    const showModal = show ? 'modal show' : 'modal hide';
    return (
        <div className={showModal}>
            <div className="modal-body">
                <div className="modal-dismiss">
                    <button onClick={onModalDismiss}>
                        <i className="bi bi-x-circle"></i>
                    </button>
                </div>
                <div className="modal-content">
                    <div>Destination</div>
                    <div>
                        <input
                            id="destination-input"
                            ref={focusDestinationInput}
                            type="number"
                            value={destination}
                            onChange={(e) => setDestination(e.target.value)}
                        />
                    </div>
                    <div className="ticket-button-container">
                        {ticketTypes.map((ticketType, i) => {
                            const ticketTypeClass = ticketType.toLowerCase().replace(' ', '-');
                            return (
                                <div className={'ticket-button ' + ticketTypeClass}>
                                    <button key={i} onClick={() => onModalSubmit(destination, ticketType)}>
                                        {ticketType}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}

function MoveDisplay({ move, moveCount }) {
    const showMoveClass = move.show ? 'move show' : 'move hide';
    const showTicketClass = move.show ? 'ticket hide' : 'ticket show';
    return (
        <div className={ "ticket-display" + " " + (move.is2x ? "double-move-indicator" : "")}>
            <span className="move-count">{moveCount}</span>
            <span className={showMoveClass}>
                <span>{move.destination}</span>
            </span>
            <span className={showTicketClass + ' ' + move.ticket.toLowerCase().replace(' ', '-')}>
                <span>{move.ticket}</span>
            </span>
        </div>
    );
}

function Board() {
    const [doubleMoveActive, setDoubleMoveActive] = useState(false);
    const ticketTypes = ['Taxi', 'Bus', 'Underground', 'Black Ticket'];
    const actions = ['Move', 'Double Move', 'Undo', 'Show All', 'Show Last'];
    const [showDestinationInputModal, setShowDestinationInputModal] = useState(false);
    const focusDestinationInput = useRef(null);

    const [moves, setMoves] = useState(() => {
        const storedMoves = localStorage.getItem('moves');
        return storedMoves
            ? JSON.parse(storedMoves)
            : Array(24)
                  .fill()
                  .map((_, i) => {
                      return {
                          show: false,
                          destination: '',
                          ticket: '',
                          is2x: false,
                      };
                  });
    });
    const [currentMove, setCurrentMove] = useState(() => {
        const storedCurrentMove = localStorage.getItem('currentMove');
        return storedCurrentMove ? parseInt(storedCurrentMove) : 0;
    });
    function modalDismiss() {
        setShowDestinationInputModal(false);
        setDoubleMoveActive(false);
    }
    function move(destination, ticketType) {
        console.log(destination, ticketType);
        setShowDestinationInputModal(false);
        const newMoves = [...moves];
        newMoves[currentMove] = {
            show: false,
            destination: destination,
            ticket: ticketType,
            is2x: doubleMoveActive,
        };
        setMoves(newMoves);
        setCurrentMove(currentMove + 1);
        // store moves and current move in local storage
        localStorage.setItem('moves', JSON.stringify(newMoves));
        localStorage.setItem('currentMove', currentMove + 1);
        if (doubleMoveActive) {
            setDoubleMoveActive(false);
            setShowDestinationInputModal(true);
        }
    }
    function handleClick(action) {
        console.log(action);
        if (action === 'Move') {
            setShowDestinationInputModal(true);
            focusDestinationInput.current.focus();
        }
        if (action === 'Double Move') {
            setDoubleMoveActive(true);
            setShowDestinationInputModal(true);
            focusDestinationInput.current.focus();
        }
        if (action === 'Undo') {
            const newMoves = [...moves];
            var newCurrentMove = currentMove;
            if (currentMove === 0) {
                return;
            }
            if (currentMove > 1 && newMoves[currentMove - 2].is2x) {
                newMoves[currentMove - 2] = {
                    show: false,
                    destination: '',
                    ticket: '',
                    is2x: false,
                };
                newMoves[currentMove - 1] = {
                    show: false,
                    destination: '',
                    ticket: '',
                    is2x: false,
                };
                newCurrentMove = newCurrentMove - 2;
            } else if (currentMove > 0) {
                newMoves[currentMove - 1] = {
                    show: false,
                    destination: '',
                    ticket: '',
                    is2x: false,
                };
                newCurrentMove = newCurrentMove - 1;
            }
            setMoves(newMoves);
            setCurrentMove(newCurrentMove);
            // store moves and current move in local storage
            localStorage.setItem('moves', JSON.stringify(newMoves));
            localStorage.setItem('currentMove', newCurrentMove);
        }
    }
    function handleButtonPress(action) {
        console.log(action);
        if (action === 'Show All') {
            const newMoves = [...moves];
            newMoves.forEach((move) => {
                move.show = true;
            });
            setMoves(newMoves);
        }
        if (action === 'Show Last') {
            const newMoves = [...moves];
            newMoves[currentMove - 1].show = true;
            setMoves(newMoves);
        }
    }
    function handleButtonRelease(action) {
        console.log(action);
        if (action === 'Show All') {
            const newMoves = [...moves];
            newMoves.forEach((move) => {
                move.show = false;
            });
            setMoves(newMoves);
        }
        if (action === 'Show Last') {
            const newMoves = [...moves];
            newMoves[currentMove - 1].show = false;
            setMoves(newMoves);
        }
    }
    return (
        <div>
            <DestinationInputModal
                show={showDestinationInputModal}
                ticketTypes={ticketTypes}
                focusDestinationInput={focusDestinationInput}
                onModalSubmit={move}
                onModalDismiss={modalDismiss}
            />
            <div className="moves-grid">
                {moves.map((move, i) => {
                    return <MoveDisplay key={i} move={move} moveCount={i + 1} />;
                })}
            </div>
            <div className="actions">
                {actions.map((action, i) => {
                    if (action === 'Move' || action === 'Double Move' || action === 'Undo') {
                        return <ActionButton key={i} action={action} onButtonClick={() => handleClick(action)} />;
                    }
                    return (
                        <ShowButton
                            key={i}
                            action={action}
                            onButtonPress={() => handleButtonPress(action)}
                            onButtonRelease={() => handleButtonRelease(action)}
                        />
                    );
                })}
            </div>
        </div>
    );
}

function App() {
    return (
        <div className="App">
            <header className="App-header">{/* <h2>Mr. X - Travel Logbook</h2> */}</header>
            <div className="board">
                <Board />
            </div>
        </div>
    );
}

export default App;
