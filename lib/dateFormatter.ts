export const dateFormatter = (date:number) => {
//   const date: Date = new Date();

//   // Format date for 'en-US' locale (e.g., "Nov 20, 2020")
//   const formattedDateUS = new Intl.DateTimeFormat("en-US", {
//     year: "numeric",
//     month: "short",
//     day: "numeric",
//   }).format(date);

  // Format date for 'en-GB' locale (e.g., "20/11/2020")
  const formattedDateGB = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);

  return formattedDateGB

};
