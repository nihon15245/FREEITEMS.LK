import React from "react";

export default function page() {
  let arr = [1, 2, 3, 2, 4, 2, 5, 3, 9, 9];

  let freq = {};

  for (let i = 0; i < arr.length; i++) {
    if (freq[arr[i]]) {
      freq[arr[i]]++; // already exists → increase count
    } else {
      freq[arr[i]] = 1; // first time → set to 1
    }
  }

  console.log(freq);

  return <div>page</div>;
}
