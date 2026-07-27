type ChangeResult = {
    type: "U" | "D" | "N";
    percent: string;
    value: number;
};

const getChange = (
    current: number,
    previous: number
): ChangeResult => {
    if (current === previous) {
        return {
            type: "N",
            percent: "0%",
            value: 0,
        };
    }

    if (previous === 0) {
        return {
            type: current > 0 ? "U" : "D",
            percent: "100%",
            value: 100,
        };
    }

    const change = ((current - previous) / Math.abs(previous)) * 100;
    const rounded = Math.abs(Number(change.toFixed(1)));

    return {
        type: change > 0 ? "U" : "D",
        percent: `${rounded}%`,
        value: rounded,
    };
};

export default getChange;