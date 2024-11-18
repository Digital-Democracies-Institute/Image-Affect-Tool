
export const ValidateEmail = (email: string) => {
    const res = email.match(
        /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
    ) ? true : false;

    if (res) {
        return { res, error: ""};
    } else {
        return { res, error: "Invalid Email"};
    }
};

export const ValidateUsername = (username: string) => {
    if (username.length >= 150) {
        return { res: false, error: "Username must contain 150 characters or fewer."};
    } else if (username.length < 3) {
        return { res: false, error: "Username must contain more then 3 characters."}
    }
    const regex = /^[a-zA-Z0-9@.+_-]*$/;
    if (!regex.test(username)) {
        return { res: false, error: "Username must contain Letters, digits, and @/./+/-/_ only."};
    }
    return { res: true, error: "" }
};


export const ValidatePassword = (password: string) => {
    if (password.length < 8) {
        return { res: false, error: "Password must contain at least 8 characters"};
    }
    // const regex = /^\d+$/;
    // if (!regex.test(password)) {
    //     return { res: false, error: "Password can't be entirely numeric"};
    // }
    return { res: true, error: "" };
}

export const ValidateReason = (reason: string) => {
    if (reason.length == 0) {
        return { res: false, error: "Please provide a reason"};
    }
    return { res: true, error: "" };
}