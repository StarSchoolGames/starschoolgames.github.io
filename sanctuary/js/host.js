/* The way back to Star School. The sanctuary runs in a frame inside it, and Star School hands over one child:
     kid        { id, name, age }
     read()     that child's sanctuary, or nothing the first time
     write(p)   keep it. Star School saves it with the child's stars, on the device and in the account
     quiet() setQuiet(v)   the sound switch they share
     hasPin() checkPin(n)  the parents' PIN. checkPin answers true, or words saying what is wrong
     leave() school()      back to the two doors, or into school
     settings   true when a grown-up opened it from Parent settings
   Opened on its own it has no child, so it goes to Star School instead. */
export const host = (() => { try { return parent !== window && parent.PETS || null; } catch (e) { return null; } })();
