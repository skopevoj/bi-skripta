:- module(harness, [t_run/3, t_wipe/0]).
:- use_module(library(solution_sequences)).
:- use_module(library(apply)).
:- use_module(library(lists)).

% t_run(+GoalText, +Max, -Out): Out = ok(Texts, More) | err(Text) | limit(Texts, true)
t_run(GoalS, Max, Out) :-
    catch(( term_string(Goal, GoalS, [variable_names(Vs), module(user)]),
            exclude(t_anon, Vs, Vs1),
            Bag = bag([]),
            M is Max + 1,
            catch(call_with_inference_limit(t_collect(Goal, Vs1, M, Bag), 3000000, R), E, true),
            arg(1, Bag, L0), reverse(L0, L),
            (   nonvar(E) -> t_err(E, S), Out = err(S)
            ;   R == inference_limit_exceeded -> Out = limit(L, true)
            ;   length(L, N), N > Max -> length(P, Max), append(P, _, L), Out = ok(P, true)
            ;   Out = ok(L, false)
            ) ),
          E2, ( t_err(E2, S2), Out = err(S2) )), !.

t_anon(N = _) :- sub_atom(N, 0, 1, _, '_').

t_collect(Goal, Vs, M, Bag) :-
    (   limit(M, user:Goal), copy_term(Vs, Vc), t_sol(Vc, S), arg(1, Bag, L), nb_setarg(1, Bag, [S|L]), fail
    ;   true
    ).

t_sol([], "true") :- !.
t_sol(Vs, S) :-
    numbervars(Vs, 0, _, [singletons(true)]),
    maplist(t_bind, Vs, Ss),
    atomic_list_concat(Ss, ', ', A), atom_string(A, S).

t_bind(N = V, S) :-
    format(string(S), '~w = ~W', [N, V, [quoted(true), numbervars(true), spacing(next_argument)]]).

t_err(E, S) :- catch(t_msg(E, S), _, fail), !.
t_err(E, S) :- format(string(S), '~q', [E]).
t_msg(E, S) :-
    '$messages':translate_message(E, L, []),
    with_output_to(string(S0), print_message_lines(current_output, '', L)),
    split_string(S0, "", "\n ", [S]).

t_wipe :- catch(unload_file('/user.pl'), _, true).
