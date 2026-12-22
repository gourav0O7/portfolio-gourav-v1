(function() {
  "use strict";
  const { useState, useRef, useEffect } = React;
  const DUE = 500;
  const CUR = "SAR";
  const ORDER = "OM-4471";
  const MAX = 4;
  const fmt = (n) => Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const ICONS = {
    back: ["0 0 16 16", '<path d="M 5.333 10.667 L 0 5.333 L 5.333 0 L 6.033 0.7 L 1.9 4.833 L 10.667 4.833 L 10.667 5.833 L 1.9 5.833 L 6.033 9.967 L 5.333 10.667 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 2.667 2.667)"/>'],
    help: ["0 0 16 16", '<path d="M 6.825 10.654 C 7.008 10.654 7.165 10.589 7.295 10.458 C 7.425 10.328 7.49 10.171 7.49 9.986 C 7.49 9.801 7.425 9.644 7.295 9.516 C 7.165 9.387 7.007 9.323 6.823 9.323 C 6.639 9.323 6.482 9.387 6.353 9.516 C 6.224 9.644 6.16 9.801 6.16 9.988 C 6.16 10.171 6.224 10.328 6.354 10.458 C 6.483 10.589 6.64 10.654 6.825 10.654 Z M 6.21 8.22 L 7.253 8.22 C 7.253 7.937 7.289 7.675 7.361 7.437 C 7.433 7.198 7.654 6.925 8.024 6.62 C 8.363 6.341 8.605 6.062 8.748 5.781 C 8.891 5.5 8.962 5.19 8.962 4.852 C 8.962 4.256 8.773 3.778 8.394 3.418 C 8.015 3.059 7.509 2.879 6.874 2.879 C 6.322 2.879 5.833 3.02 5.407 3.303 C 4.981 3.586 4.671 3.972 4.476 4.461 L 5.424 4.817 C 5.548 4.504 5.731 4.261 5.972 4.09 C 6.212 3.92 6.491 3.834 6.808 3.834 C 7.161 3.834 7.449 3.932 7.672 4.127 C 7.896 4.322 8.007 4.575 8.007 4.885 C 8.007 5.12 7.937 5.344 7.797 5.558 C 7.656 5.772 7.454 5.989 7.189 6.209 C 6.861 6.493 6.616 6.78 6.453 7.072 C 6.291 7.363 6.21 7.746 6.21 8.22 Z M 6.767 13.537 C 5.839 13.537 4.964 13.36 4.141 13.005 C 3.318 12.651 2.599 12.167 1.985 11.552 C 1.37 10.937 0.886 10.219 0.531 9.396 C 0.177 8.573 0 7.698 0 6.771 C 0 5.832 0.177 4.952 0.531 4.129 C 0.886 3.305 1.37 2.589 1.984 1.98 C 2.598 1.371 3.317 0.889 4.14 0.533 C 4.963 0.178 5.838 0 6.765 0 C 7.704 0 8.585 0.178 9.409 0.533 C 10.232 0.888 10.948 1.37 11.557 1.979 C 12.166 2.588 12.648 3.304 13.004 4.127 C 13.359 4.95 13.537 5.831 13.537 6.77 C 13.537 7.698 13.359 8.573 13.003 9.396 C 12.648 10.219 12.166 10.938 11.557 11.552 C 10.947 12.167 10.231 12.651 9.409 13.005 C 8.586 13.36 7.705 13.537 6.767 13.537 Z M 6.766 12.401 C 8.333 12.401 9.664 11.852 10.757 10.755 C 11.85 9.658 12.397 8.33 12.397 6.77 C 12.397 5.203 11.85 3.873 10.757 2.78 C 9.664 1.686 8.333 1.14 6.764 1.14 C 5.207 1.14 3.879 1.686 2.782 2.78 C 1.684 3.873 1.135 5.204 1.135 6.772 C 1.135 8.33 1.684 9.657 2.781 10.755 C 3.879 11.852 5.207 12.401 6.766 12.401 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 1.234 1.230)"/>'],
    info: ["0 0 16 16", '<path d="M 6.217 10 L 7.217 10 L 7.217 6 L 6.217 6 L 6.217 10 Z M 6.666 4.767 C 6.822 4.767 6.953 4.716 7.058 4.613 C 7.164 4.511 7.217 4.384 7.217 4.233 C 7.217 4.073 7.164 3.938 7.059 3.83 C 6.953 3.721 6.823 3.667 6.667 3.667 C 6.511 3.667 6.381 3.721 6.275 3.83 C 6.169 3.938 6.117 4.073 6.117 4.233 C 6.117 4.384 6.169 4.511 6.275 4.613 C 6.38 4.716 6.511 4.767 6.666 4.767 Z M 6.671 13.333 C 5.752 13.333 4.888 13.158 4.079 12.808 C 3.271 12.458 2.564 11.981 1.958 11.375 C 1.353 10.769 0.875 10.062 0.525 9.253 C 0.175 8.443 0 7.579 0 6.658 C 0 5.738 0.175 4.873 0.525 4.064 C 0.875 3.255 1.353 2.55 1.958 1.95 C 2.564 1.35 3.271 0.875 4.081 0.525 C 4.89 0.175 5.755 0 6.675 0 C 7.595 0 8.46 0.175 9.269 0.525 C 10.079 0.875 10.783 1.35 11.383 1.95 C 11.983 2.55 12.458 3.256 12.808 4.067 C 13.158 4.878 13.333 5.743 13.333 6.662 C 13.333 7.581 13.158 8.445 12.808 9.254 C 12.458 10.062 11.983 10.768 11.383 11.372 C 10.783 11.975 10.078 12.453 9.267 12.805 C 8.456 13.157 7.59 13.333 6.671 13.333 Z M 6.675 12.333 C 8.247 12.333 9.583 11.781 10.683 10.675 C 11.783 9.569 12.333 8.231 12.333 6.658 C 12.333 5.086 11.784 3.75 10.686 2.65 C 9.589 1.55 8.249 1 6.667 1 C 5.1 1 3.764 1.549 2.658 2.647 C 1.553 3.745 1 5.085 1 6.667 C 1 8.233 1.553 9.569 2.658 10.675 C 3.764 11.781 5.103 12.333 6.675 12.333 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 1.333 1.333)"/>'],
    up: ["0 0 16 16", '<path d="M 3.775 4.312 C 3.709 4.312 3.648 4.3 3.592 4.278 C 3.537 4.256 3.481 4.217 3.425 4.162 L 0.125 0.862 C 0.037 0.773 -0.005 0.653 0 0.503 C 0.006 0.353 0.053 0.234 0.142 0.145 C 0.253 0.034 0.373 -0.013 0.5 0.003 C 0.628 0.02 0.742 0.073 0.842 0.162 L 3.775 3.095 L 6.709 0.162 C 6.798 0.073 6.917 0.023 7.067 0.012 C 7.217 0 7.337 0.05 7.425 0.162 C 7.537 0.25 7.584 0.367 7.567 0.512 C 7.55 0.656 7.498 0.778 7.409 0.878 L 4.125 4.162 C 4.07 4.217 4.014 4.256 3.959 4.278 C 3.903 4.3 3.842 4.312 3.775 4.312 L 3.775 4.312 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(-1 0 0 -1 11.795 10.050)"/>'],
    plus: ["0 0 16 16", '<path d="M 4.664 9.333 C 4.521 9.333 4.403 9.285 4.308 9.19 C 4.214 9.094 4.167 8.975 4.167 8.833 L 4.167 5.167 L 0.5 5.167 C 0.358 5.167 0.24 5.118 0.144 5.022 C 0.048 4.926 0 4.806 0 4.664 C 0 4.521 0.048 4.403 0.144 4.308 C 0.24 4.214 0.358 4.167 0.5 4.167 L 4.167 4.167 L 4.167 0.5 C 4.167 0.358 4.215 0.24 4.311 0.144 C 4.408 0.048 4.527 0 4.67 0 C 4.812 0 4.931 0.048 5.025 0.144 C 5.119 0.24 5.167 0.358 5.167 0.5 L 5.167 4.167 L 8.833 4.167 C 8.975 4.167 9.094 4.215 9.19 4.311 C 9.285 4.408 9.333 4.527 9.333 4.67 C 9.333 4.812 9.285 4.931 9.19 5.025 C 9.094 5.119 8.975 5.167 8.833 5.167 L 5.167 5.167 L 5.167 8.833 C 5.167 8.975 5.118 9.094 5.022 9.19 C 4.926 9.285 4.806 9.333 4.664 9.333 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 3.333 3.333)"/>'],
    x: ["0 0 16 16", '<path d="M 4.35 5.05 L 0.85 8.55 C 0.75 8.65 0.633 8.7 0.5 8.7 C 0.367 8.7 0.25 8.65 0.15 8.55 C 0.05 8.45 0 8.333 0 8.2 C 0 8.067 0.05 7.95 0.15 7.85 L 3.65 4.35 L 0.15 0.85 C 0.05 0.75 0 0.633 0 0.5 C 0 0.367 0.05 0.25 0.15 0.15 C 0.25 0.05 0.367 0 0.5 0 C 0.633 0 0.75 0.05 0.85 0.15 L 4.35 3.65 L 7.85 0.15 C 7.95 0.05 8.067 0 8.2 0 C 8.333 0 8.45 0.05 8.55 0.15 C 8.65 0.25 8.7 0.367 8.7 0.5 C 8.7 0.633 8.65 0.75 8.55 0.85 L 5.05 4.35 L 8.55 7.85 C 8.65 7.95 8.7 8.067 8.7 8.2 C 8.7 8.333 8.65 8.45 8.55 8.55 C 8.45 8.65 8.333 8.7 8.2 8.7 C 8.067 8.7 7.95 8.65 7.85 8.55 L 4.35 5.05 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 3.650 3.650)"/>'],
    tick: ["0 0 16 16", '<path d="M 5.683 9.7 L 10.4 4.983 L 9.633 4.233 L 5.683 8.183 L 3.683 6.183 L 2.933 6.933 L 5.683 9.7 Z M 6.667 13.333 C 5.756 13.333 4.894 13.158 4.083 12.808 C 3.272 12.458 2.564 11.981 1.958 11.375 C 1.353 10.769 0.875 10.061 0.525 9.25 C 0.175 8.439 0 7.578 0 6.667 C 0 5.744 0.175 4.878 0.525 4.067 C 0.875 3.256 1.353 2.55 1.958 1.95 C 2.564 1.35 3.272 0.875 4.083 0.525 C 4.894 0.175 5.756 0 6.667 0 C 7.589 0 8.456 0.175 9.267 0.525 C 10.078 0.875 10.783 1.35 11.383 1.95 C 11.983 2.55 12.458 3.256 12.808 4.067 C 13.158 4.878 13.333 5.744 13.333 6.667 C 13.333 7.578 13.158 8.439 12.808 9.25 C 12.458 10.061 11.983 10.769 11.383 11.375 C 10.783 11.981 10.078 12.458 9.267 12.808 C 8.456 13.158 7.589 13.333 6.667 13.333 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 1.333 1.333)"/>'],
    yes: ["0 0 16 16", '<path d="M 3.517 7.433 C 3.45 7.433 3.389 7.422 3.333 7.4 C 3.278 7.378 3.222 7.339 3.167 7.283 L 0.15 4.267 C 0.05 4.167 0 4.044 0 3.9 C 0 3.756 0.05 3.633 0.15 3.533 C 0.25 3.433 0.367 3.383 0.5 3.383 C 0.633 3.383 0.75 3.433 0.85 3.533 L 3.517 6.2 L 9.567 0.15 C 9.667 0.05 9.786 0 9.925 0 C 10.064 0 10.183 0.05 10.283 0.15 C 10.383 0.25 10.433 0.369 10.433 0.508 C 10.433 0.647 10.383 0.767 10.283 0.867 L 3.867 7.283 C 3.811 7.339 3.756 7.378 3.7 7.4 C 3.644 7.422 3.583 7.433 3.517 7.433 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 2.783 4.267)"/>'],
    cash: ["0 0 16 16", '<path d="M 12.549 0 C 12.933 0 13.303 0.153 13.575 0.425 C 13.847 0.697 14 1.066 14 1.45 L 14 7.504 C 14 7.889 13.847 8.258 13.575 8.53 C 13.303 8.802 12.933 8.955 12.549 8.955 L 1.45 8.955 C 1.066 8.955 0.697 8.802 0.425 8.53 C 0.153 8.258 0 7.889 0 7.504 L 0 1.45 C 0 1.066 0.153 0.697 0.425 0.425 C 0.697 0.153 1.066 0 1.45 0 L 12.549 0 Z M 1.45 0.883 C 1.3 0.883 1.155 0.942 1.049 1.049 C 0.942 1.155 0.883 1.3 0.883 1.45 L 0.883 7.504 C 0.883 7.654 0.943 7.799 1.049 7.905 C 1.155 8.012 1.3 8.072 1.45 8.072 L 12.549 8.072 C 12.699 8.072 12.844 8.012 12.95 7.905 C 13.057 7.799 13.117 7.654 13.117 7.504 L 13.117 1.45 C 13.117 1.3 13.057 1.155 12.95 1.049 C 12.844 0.943 12.699 0.883 12.549 0.883 L 1.45 0.883 Z M 7 2.271 C 7.29 2.271 7.577 2.328 7.845 2.438 C 8.112 2.549 8.356 2.712 8.561 2.917 C 8.765 3.122 8.928 3.365 9.039 3.633 C 9.15 3.901 9.207 4.188 9.207 4.478 C 9.207 4.767 9.15 5.055 9.039 5.322 C 8.928 5.59 8.765 5.833 8.561 6.038 C 8.356 6.243 8.112 6.406 7.845 6.517 C 7.577 6.627 7.29 6.685 7 6.685 C 6.415 6.684 5.852 6.452 5.438 6.038 C 5.025 5.624 4.792 5.063 4.792 4.478 C 4.792 3.892 5.025 3.331 5.438 2.917 C 5.852 2.503 6.415 2.271 7 2.271 Z M 7 3.153 C 6.649 3.153 6.312 3.293 6.063 3.541 C 5.815 3.789 5.676 4.126 5.676 4.478 C 5.676 4.829 5.815 5.166 6.063 5.414 C 6.312 5.662 6.649 5.802 7 5.802 C 7.174 5.802 7.346 5.768 7.507 5.701 C 7.667 5.635 7.813 5.537 7.936 5.414 C 8.058 5.291 8.156 5.145 8.223 4.984 C 8.289 4.824 8.324 4.651 8.324 4.478 C 8.324 4.304 8.289 4.131 8.223 3.971 C 8.156 3.81 8.058 3.664 7.936 3.541 C 7.813 3.418 7.667 3.32 7.507 3.254 C 7.346 3.187 7.174 3.153 7 3.153 Z M 2.873 3.798 C 2.962 3.816 3.046 3.85 3.121 3.9 L 3.228 3.987 L 3.313 4.093 C 3.389 4.206 3.431 4.34 3.431 4.478 C 3.431 4.661 3.357 4.838 3.228 4.968 C 3.097 5.098 2.92 5.171 2.736 5.171 C 2.553 5.171 2.376 5.098 2.246 4.968 C 2.116 4.838 2.043 4.661 2.043 4.478 C 2.043 4.294 2.116 4.117 2.246 3.987 L 2.352 3.9 C 2.465 3.825 2.599 3.784 2.736 3.784 L 2.873 3.798 Z M 11.398 3.798 C 11.487 3.816 11.572 3.85 11.647 3.9 L 11.753 3.987 L 11.84 4.093 C 11.915 4.206 11.956 4.34 11.956 4.478 C 11.956 4.661 11.883 4.838 11.753 4.968 C 11.623 5.098 11.447 5.171 11.263 5.171 C 11.079 5.171 10.902 5.098 10.772 4.968 C 10.675 4.87 10.609 4.747 10.582 4.613 L 10.569 4.478 L 10.582 4.342 C 10.609 4.209 10.675 4.085 10.772 3.987 L 10.878 3.9 C 10.991 3.825 11.125 3.784 11.263 3.784 L 11.398 3.798 Z M 2.736 4.288 C 2.686 4.288 2.638 4.308 2.603 4.344 C 2.567 4.379 2.548 4.428 2.548 4.478 L 2.562 4.55 C 2.571 4.573 2.585 4.594 2.603 4.611 C 2.638 4.647 2.686 4.667 2.736 4.667 C 2.786 4.667 2.835 4.647 2.87 4.611 C 2.906 4.576 2.926 4.528 2.926 4.478 C 2.926 4.427 2.906 4.379 2.87 4.344 C 2.835 4.308 2.786 4.288 2.736 4.288 Z M 11.19 4.303 L 11.129 4.344 C 11.094 4.379 11.073 4.428 11.073 4.478 C 11.073 4.528 11.094 4.576 11.129 4.611 C 11.164 4.647 11.213 4.667 11.263 4.667 C 11.288 4.667 11.312 4.662 11.335 4.652 L 11.396 4.611 C 11.414 4.594 11.428 4.572 11.438 4.55 L 11.452 4.478 L 11.438 4.405 L 11.396 4.344 C 11.379 4.326 11.358 4.312 11.335 4.303 L 11.263 4.288 C 11.238 4.288 11.213 4.293 11.19 4.303 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 1.000 4)"/>'],
    card: ["0 0 16 16", '<path d="M 13 0 L 1 0 C 0.735 0 0.48 0.105 0.293 0.293 C 0.105 0.48 0 0.735 0 1 L 0 9 C 0 9.265 0.105 9.52 0.293 9.707 C 0.48 9.895 0.735 10 1 10 L 13 10 C 13.265 10 13.52 9.895 13.707 9.707 C 13.895 9.52 14 9.265 14 9 L 14 1 C 14 0.735 13.895 0.48 13.707 0.293 C 13.52 0.105 13.265 0 13 0 Z M 13 1 L 13 2.5 L 1 2.5 L 1 1 L 13 1 Z M 13 9 L 1 9 L 1 3.5 L 13 3.5 L 13 9 Z M 12 7.5 C 12 7.633 11.947 7.76 11.854 7.854 C 11.76 7.947 11.633 8 11.5 8 L 9.5 8 C 9.367 8 9.24 7.947 9.146 7.854 C 9.053 7.76 9 7.633 9 7.5 C 9 7.367 9.053 7.24 9.146 7.146 C 9.24 7.053 9.367 7 9.5 7 L 11.5 7 C 11.633 7 11.76 7.053 11.854 7.146 C 11.947 7.24 12 7.367 12 7.5 Z M 8 7.5 C 8 7.633 7.947 7.76 7.854 7.854 C 7.76 7.947 7.633 8 7.5 8 L 6.5 8 C 6.367 8 6.24 7.947 6.146 7.854 C 6.053 7.76 6 7.633 6 7.5 C 6 7.367 6.053 7.24 6.146 7.146 C 6.24 7.053 6.367 7 6.5 7 L 7.5 7 C 7.633 7 7.76 7.053 7.854 7.146 C 7.947 7.24 8 7.367 8 7.5 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 1 3)"/>'],
    bank: ["0 0 16 16", '<path d="M 8.867 7.067 C 9.144 7.067 9.392 6.958 9.608 6.742 C 9.825 6.525 9.933 6.272 9.933 5.983 C 9.933 5.706 9.825 5.461 9.608 5.25 C 9.392 5.039 9.144 4.933 8.867 4.933 C 8.589 4.933 8.342 5.039 8.125 5.25 C 7.908 5.461 7.8 5.706 7.8 5.983 C 7.8 6.272 7.908 6.525 8.125 6.742 C 8.342 6.958 8.589 7.067 8.867 7.067 Z M 1 10.117 L 1 11 L 1 1 L 1 10.117 Z M 1 12 C 0.744 12 0.514 11.9 0.308 11.7 C 0.103 11.5 0 11.267 0 11 L 0 1 C 0 0.744 0.103 0.514 0.308 0.308 C 0.514 0.103 0.744 0 1 0 L 11 0 C 11.267 0 11.5 0.103 11.7 0.308 C 11.9 0.514 12 0.744 12 1 L 12 3.233 L 11 3.233 L 11 1 L 1 1 L 1 11 L 11 11 L 11 8.783 L 12 8.783 L 12 11 C 12 11.267 11.9 11.5 11.7 11.7 C 11.5 11.9 11.267 12 11 12 L 1 12 Z M 6.967 9.117 C 6.589 9.117 6.289 9.006 6.067 8.783 C 5.844 8.561 5.733 8.267 5.733 7.9 L 5.733 4.117 C 5.733 3.739 5.844 3.442 6.067 3.225 C 6.289 3.008 6.589 2.9 6.967 2.9 L 11.467 2.9 C 11.844 2.9 12.144 3.008 12.367 3.225 C 12.589 3.442 12.7 3.739 12.7 4.117 L 12.7 7.9 C 12.7 8.267 12.589 8.561 12.367 8.783 C 12.144 9.006 11.844 9.117 11.467 9.117 L 6.967 9.117 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 2 2)"/>'],
    online: ["0 0 16 16", '<path d="M 2.365 0.918 L 0 0.918 L 0 0 L 2.471 0 C 2.919 0 3.282 0.363 3.282 0.812 L 3.282 7.165 C 3.282 7.613 2.919 7.977 2.471 7.977 L 0 7.977 L 0 7.059 L 2.365 7.059 L 2.365 0.918 Z" fill="currentColor" fill-rule="evenodd" transform="matrix(1 0 0 1 10.759 4.717)"/><path d="M 0 0 L 0.706 0 L 0.706 0.706 L 0 0.706 L 0 0 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 11.677 6.588)"/><path d="M 0 0 L 0.706 0 L 0.706 2.471 L 0 2.471 L 0 0 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 11.677 8.000)"/><path d="M 0 0.459 C 0 0.205 0.205 0 0.459 0 L 7.518 0 C 7.771 0 7.976 0.205 7.976 0.459 C 7.976 0.712 7.771 0.918 7.518 0.918 L 0.459 0.918 C 0.205 0.918 0 0.712 0 0.459 Z" fill="currentColor" fill-rule="evenodd" transform="matrix(1 0 0 1 2.747 4.718)"/><path d="M 0.918 0.918 L 0.918 11.082 L 7.553 11.082 L 7.553 0.918 L 0.918 0.918 Z M 0.706 0 C 0.316 0 0 0.316 0 0.706 L 0 11.294 C 0 11.684 0.316 12 0.706 12 L 7.765 12 C 8.155 12 8.471 11.684 8.471 11.294 L 8.471 0.706 C 8.471 0.316 8.155 0 7.765 0 L 0.706 0 Z" fill="currentColor" fill-rule="evenodd" transform="matrix(1 0 0 1 2.500 2)"/><path d="M 0 0 L 0.706 0 L 0.706 0.706 L 0 0.706 L 0 0 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 4.618 6.941)"/><path d="M 0 0 L 0.706 0 L 0.706 0.706 L 0 0.706 L 0 0 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 4.618 9.059)"/><path d="M 0 0 L 0.706 0 L 0.706 0.706 L 0 0.706 L 0 0 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 4.618 11.177)"/><path d="M 0 0 L 0.706 0 L 0.706 0.706 L 0 0.706 L 0 0 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 8.147 6.941)"/><path d="M 0 0 L 0.706 0 L 0.706 0.706 L 0 0.706 L 0 0 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 8.147 9.059)"/><path d="M 0 0 L 0.706 0 L 0.706 0.706 L 0 0.706 L 0 0 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 8.147 11.177)"/><path d="M 0 0 L 0.706 0 L 0.706 0.706 L 0 0.706 L 0 0 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 6.382 6.941)"/><path d="M 0 0 L 0.706 0 L 0.706 0.706 L 0 0.706 L 0 0 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 6.382 9.059)"/><path d="M 0 0 L 0.706 0 L 0.706 0.706 L 0 0.706 L 0 0 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 6.382 11.177)"/>'],
    time: ["0 0 16 16", '<path d="M 7 13.233 C 10.442 13.233 13.233 10.442 13.233 7 C 13.233 3.558 10.442 0.767 7 0.767 C 3.558 0.767 0.767 3.558 0.767 7 C 0.767 10.442 3.558 13.233 7 13.233 Z M 7 14 C 10.866 14 14 10.866 14 7 C 14 3.134 10.866 0 7 0 C 3.134 0 0 3.134 0 7 C 0 10.866 3.134 14 7 14 Z" fill="currentColor" fill-rule="evenodd" transform="matrix(1 0 0 1 1 1)"/><path d="M 2.877 0 C 3.089 0 3.26 0.172 3.26 0.384 L 3.26 3.794 C 3.26 3.941 3.204 4.082 3.104 4.189 L 0.663 6.783 C 0.518 6.938 0.275 6.945 0.121 6.8 C -0.034 6.655 -0.041 6.412 0.104 6.258 L 2.493 3.718 L 2.493 0.384 C 2.493 0.172 2.665 0 2.877 0 Z" fill="currentColor" fill-rule="evenodd" transform="matrix(1 0 0 1 5.219 4.068)"/>'],
    warn: ["0 0 16 16", '<path d="M 0 12.667 L 7.333 0 L 14.667 12.667 L 0 12.667 Z M 1.733 11.667 L 12.933 11.667 L 7.333 2 L 1.733 11.667 Z M 7.403 10.717 C 7.545 10.717 7.664 10.668 7.758 10.572 C 7.853 10.476 7.9 10.356 7.9 10.214 C 7.9 10.071 7.852 9.953 7.755 9.858 C 7.659 9.764 7.54 9.717 7.397 9.717 C 7.255 9.717 7.136 9.765 7.042 9.861 C 6.947 9.958 6.9 10.077 6.9 10.22 C 6.9 10.362 6.948 10.481 7.045 10.575 C 7.141 10.669 7.26 10.717 7.403 10.717 Z M 6.9 8.867 L 7.9 8.867 L 7.9 5.133 L 6.9 5.133 L 6.9 8.867 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 0.667 1.333)"/>'],
    offline: ["0 0 16 16", '<path d="M 3.333 10 L 10 10 L 10 9 L 3.333 9 L 3.333 10 Z M 6.617 7.9 L 9.25 5.283 L 8.55 4.583 L 7.133 5.983 L 7.133 2.667 L 6.133 2.667 L 6.133 5.983 L 4.717 4.583 L 4.017 5.283 L 6.617 7.9 Z M 6.667 13.333 C 5.756 13.333 4.894 13.158 4.083 12.808 C 3.272 12.458 2.564 11.981 1.958 11.375 C 1.353 10.769 0.875 10.061 0.525 9.25 C 0.175 8.439 0 7.578 0 6.667 C 0 5.744 0.175 4.878 0.525 4.067 C 0.875 3.256 1.353 2.55 1.958 1.95 C 2.564 1.35 3.272 0.875 4.083 0.525 C 4.894 0.175 5.756 0 6.667 0 C 7.589 0 8.456 0.175 9.267 0.525 C 10.078 0.875 10.783 1.35 11.383 1.95 C 11.983 2.55 12.458 3.256 12.808 4.067 C 13.158 4.878 13.333 5.744 13.333 6.667 C 13.333 7.578 13.158 8.439 12.808 9.25 C 12.458 10.061 11.983 10.769 11.383 11.375 C 10.783 11.981 10.078 12.458 9.267 12.808 C 8.456 13.158 7.589 13.333 6.667 13.333 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 1.333 1.333)"/>']
  };
  const Icon = ({ n, s = 20 }) => /* @__PURE__ */ React.createElement("svg", { width: s, height: s, viewBox: ICONS[n][0], fill: "none", "aria-hidden": "true", dangerouslySetInnerHTML: { __html: ICONS[n][1] } });
  const METHODS = [
    { id: "Credit / Debit Card", short: "Card", icon: "card", kind: "card" },
    { id: "Bank Transfer", short: "Bank", icon: "bank", kind: "online" },
    { id: "Online Payment", short: "Online", icon: "online", kind: "online" }
  ];
  const methodOf = (id) => METHODS.find((m) => m.id === id) || METHODS[0];
  const Note = ({ t }) => /* @__PURE__ */ React.createElement("g", { transform: t }, /* @__PURE__ */ React.createElement("rect", { x: "-46", y: "-22", width: "92", height: "44", rx: "2", fill: "#d9e2d3" }), /* @__PURE__ */ React.createElement("rect", { x: "-42", y: "-18", width: "84", height: "36", rx: "1", fill: "none", stroke: "#7f9a7c", strokeWidth: "1" }), /* @__PURE__ */ React.createElement("circle", { r: "11", fill: "#b9cbb3", stroke: "#7f9a7c", strokeWidth: "1" }), /* @__PURE__ */ React.createElement("text", { x: "-38", y: "-7", fontSize: "9", fontWeight: "700", fill: "#4c6a4c", fontFamily: "Poppins, sans-serif" }, "100"), /* @__PURE__ */ React.createElement("text", { x: "38", y: "15", fontSize: "9", fontWeight: "700", fill: "#4c6a4c", fontFamily: "Poppins, sans-serif", textAnchor: "end" }, "100"));
  const Scene = ({ kind }) => {
    if (kind === "cash") return /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement("rect", { x: "-200", y: "-200", width: "400", height: "400", fill: "#6d5a4a" }), /* @__PURE__ */ React.createElement("path", { d: "M-200-58H200M-200 8H200M-200 74H200", stroke: "#5d4c3e", strokeWidth: "2" }), /* @__PURE__ */ React.createElement(Note, { t: "translate(-6 -26) rotate(-14)" }), /* @__PURE__ */ React.createElement(Note, { t: "translate(4 0) rotate(-3)" }), /* @__PURE__ */ React.createElement(Note, { t: "translate(8 27) rotate(9)" }));
    if (kind === "card") return /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement("rect", { x: "-200", y: "-200", width: "400", height: "400", fill: "#aeb4be" }), /* @__PURE__ */ React.createElement("g", { transform: "rotate(-5)" }, /* @__PURE__ */ React.createElement("path", { d: "M-30-52H30V50l-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4-6-4-6 4z", fill: "#fff" }), /* @__PURE__ */ React.createElement("rect", { x: "-16", y: "-43", width: "32", height: "5", fill: "#3b3f47" }), /* @__PURE__ */ React.createElement("path", { d: "M-22-28H22M-22-20H10M-22-12H16", stroke: "#a9aeb7", strokeWidth: "2.5" }), /* @__PURE__ */ React.createElement("text", { x: "0", y: "8", fontSize: "13", fontWeight: "700", fill: "#1a1c21", textAnchor: "middle", fontFamily: "Poppins, sans-serif" }, "200.00"), /* @__PURE__ */ React.createElement("text", { x: "0", y: "22", fontSize: "7.5", fontWeight: "600", fill: "#5c6068", textAnchor: "middle", fontFamily: "Poppins, sans-serif" }, "APPROVED"), /* @__PURE__ */ React.createElement("path", { d: "M-22 32H22", stroke: "#a9aeb7", strokeWidth: "2.5" })));
    return /* @__PURE__ */ React.createElement("g", null, /* @__PURE__ */ React.createElement("rect", { x: "-200", y: "-200", width: "400", height: "400", fill: "#c4c8d0" }), /* @__PURE__ */ React.createElement("g", { transform: "rotate(4)" }, /* @__PURE__ */ React.createElement("rect", { x: "-30", y: "-56", width: "60", height: "112", rx: "8", fill: "#1a1c21" }), /* @__PURE__ */ React.createElement("rect", { x: "-26", y: "-51", width: "52", height: "102", rx: "5", fill: "#fff" }), /* @__PURE__ */ React.createElement("circle", { cy: "-20", r: "11", fill: "#5468fa" }), /* @__PURE__ */ React.createElement("path", { d: "M-5-20l4 4 7-8", stroke: "#fff", strokeWidth: "2.5", fill: "none" }), /* @__PURE__ */ React.createElement("path", { d: "M-16 4H16M-11 12H11", stroke: "#a9aeb7", strokeWidth: "3" }), /* @__PURE__ */ React.createElement("rect", { x: "-18", y: "30", width: "36", height: "9", rx: "3", fill: "#eef0fe" })));
  };
  const CROPS = ["-60 -60 120 120", "-38 -50 92 92", "-66 -40 104 104", "-44 -58 100 100"];
  const Shot = ({ kind, i = 0 }) => /* @__PURE__ */ React.createElement("svg", { className: "cp-shot", viewBox: CROPS[i % 4], preserveAspectRatio: "xMidYMid slice", role: "img", "aria-label": "Payment proof photo" }, /* @__PURE__ */ React.createElement(Scene, { kind }));
  function Amount({ label, value, onChange, error, focus }) {
    return /* @__PURE__ */ React.createElement("div", { className: "om-amount" + (error ? " is-error" : "") + (focus ? " is-focus" : "") }, /* @__PURE__ */ React.createElement("span", { className: "om-amount__cur" }, CUR), /* @__PURE__ */ React.createElement(
      "input",
      {
        className: "om-amount__in",
        inputMode: "decimal",
        type: "text",
        "aria-label": label,
        placeholder: "0.00",
        value,
        onChange: (e) => onChange(e.target.value.replace(/[^0-9.]/g, ""))
      }
    ));
  }
  function MethodSelect({ value, onChange, error, startOpen }) {
    const [open, setOpen] = useState(!!startOpen);
    const ref = useRef(null);
    useEffect(() => {
      const out = (e) => {
        if (ref.current && !ref.current.contains(e.target)) setOpen(false);
      };
      document.addEventListener("pointerdown", out);
      return () => document.removeEventListener("pointerdown", out);
    }, []);
    return /* @__PURE__ */ React.createElement("div", { className: "om-dd" + (open ? " is-open" : "") + (error ? " is-error" : ""), ref }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "om-dd__btn", "aria-haspopup": "listbox", "aria-expanded": open, onClick: () => setOpen(!open) }, /* @__PURE__ */ React.createElement("span", { className: value ? "lbl" : "ph" }, value ? methodOf(value).short : "Method"), /* @__PURE__ */ React.createElement("span", { className: "cp-chev" }, /* @__PURE__ */ React.createElement(Icon, { n: "up", s: 16 }))), /* @__PURE__ */ React.createElement("div", { className: "om-dd__menu", role: "listbox" }, METHODS.map((m) => /* @__PURE__ */ React.createElement(
      "div",
      {
        key: m.id,
        role: "option",
        "aria-selected": m.id === value,
        className: "om-dd__opt" + (m.id === value ? " is-sel" : ""),
        onClick: () => {
          onChange(m.id);
          setOpen(false);
        }
      },
      /* @__PURE__ */ React.createElement(Icon, { n: m.icon, s: 18 }),
      /* @__PURE__ */ React.createElement("span", null, m.id)
    ))));
  }
  function Proofs({ items, required, onAdd, onRemove }) {
    if (!items.length) return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("button", { type: "button", className: "cp-attach om-btn om-btn--full " + (required ? "is-required" : "om-btn--secondary"), onClick: onAdd }, /* @__PURE__ */ React.createElement(Icon, { n: "plus" }), " Attach payment proof"), required && /* @__PURE__ */ React.createElement(Assist, { error: true }, "Proof is required to continue"));
    return /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement("div", { className: "cp-proofs" }, items.map((p, i) => /* @__PURE__ */ React.createElement("div", { className: "cp-proof", key: p.id }, /* @__PURE__ */ React.createElement(Shot, { kind: p.kind, i }), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => onRemove(i), "aria-label": "Remove photo" }, /* @__PURE__ */ React.createElement(Icon, { n: "x", s: 12 })))), items.length < MAX && /* @__PURE__ */ React.createElement("button", { type: "button", className: "cp-proof cp-proof--add", onClick: onAdd, "aria-label": "Add another photo" }, /* @__PURE__ */ React.createElement(Icon, { n: "plus" }))), items.length === MAX && /* @__PURE__ */ React.createElement(Assist, null, MAX, " of ", MAX, " photos. That\u2019s the limit."));
  }
  const Assist = ({ error, children }) => /* @__PURE__ */ React.createElement("div", { className: "om-assist" + (error ? " is-error" : "") }, error && /* @__PURE__ */ React.createElement(Icon, { n: "info", s: 12 }), children);
  const Ready = () => /* @__PURE__ */ React.createElement("span", { className: "om-tag om-tag--green" }, "Ready");
  function Sheet({ title, body, onClose }) {
    return /* @__PURE__ */ React.createElement("div", { className: "cp-overlay" }, /* @__PURE__ */ React.createElement("div", { className: "cp-scrim", onClick: onClose }), /* @__PURE__ */ React.createElement("div", { className: "cp-sheet", role: "dialog", "aria-label": title }, /* @__PURE__ */ React.createElement("span", { className: "om-radiocard__ic" }, /* @__PURE__ */ React.createElement(Icon, { n: "info" })), /* @__PURE__ */ React.createElement("h2", null, title), /* @__PURE__ */ React.createElement("p", null, body), /* @__PURE__ */ React.createElement("button", { type: "button", className: "om-btn om-btn--full", onClick: onClose }, "Okay, got it")));
  }
  function Camera({ label, kind, count, onClose, onCapture }) {
    const [flash, setFlash] = useState(false);
    const shoot = () => {
      setFlash(true);
      setTimeout(() => {
        onCapture();
        setFlash(false);
      }, 300);
    };
    return /* @__PURE__ */ React.createElement("div", { className: "cp-overlay cp-cam" }, /* @__PURE__ */ React.createElement("div", { className: "cp-cam__bar" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: onClose, "aria-label": "Close camera" }, /* @__PURE__ */ React.createElement(Icon, { n: "x" })), /* @__PURE__ */ React.createElement("b", null, "Proof of payment"), /* @__PURE__ */ React.createElement("span", null, label)), /* @__PURE__ */ React.createElement("div", { className: "cp-cam__view" }, /* @__PURE__ */ React.createElement("svg", { viewBox: "-75 -100 150 200", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement(Scene, { kind })), /* @__PURE__ */ React.createElement("i", { className: "cp-cam__frame" }), /* @__PURE__ */ React.createElement("p", null, "Frame the ", kind === "cash" ? "collected cash" : "transaction confirmation", " and capture"), flash && /* @__PURE__ */ React.createElement("i", { className: "cp-cam__flash" })), /* @__PURE__ */ React.createElement("div", { className: "cp-cam__foot" }, /* @__PURE__ */ React.createElement("span", { className: "cp-cam__count" }, count, " of ", MAX), /* @__PURE__ */ React.createElement("button", { type: "button", className: "cp-cam__shutter", onClick: shoot, "aria-label": "Capture" }), /* @__PURE__ */ React.createElement("span", { className: "cp-cam__count" })));
  }
  const Q = new URLSearchParams(location.search);
  ["static", "embed", "bare", "fill"].forEach((k) => {
    if (Q.get(k) === "1") document.documentElement.classList.add("is-" + k);
  });
  const pr = (n, kind) => Array.from({ length: n }, (_, i) => ({ id: "seed-" + kind + i, kind }));
  const CARD = "Credit / Debit Card";
  const SPLIT = { cash: "300", cashProofs: pr(1, "cash"), other: "200", method: CARD, otherProofs: pr(1, "card") };
  const SEEDS = {
    empty: {},
    typing: { cash: "300", driver: "cash", focus: true },
    cash: { cash: "300", cashProofs: pr(1, "cash") },
    partial: { cash: "300", other: "200", driver: "cash", focus: true },
    filled: SPLIT,
    methodneeded: { cash: "300", cashProofs: pr(1, "cash"), other: "200", reqMethod: true, menu: true },
    proofreq: { ...SPLIT, cashProofs: [], reqCash: true },
    exceeds: { other: "600", method: CARD },
    overpaid: { cash: "600", cashProofs: pr(1, "cash") },
    maxproof: { ...SPLIT, cashProofs: pr(4, "cash") },
    limit: { other: "600", method: CARD, overlay: "sheet-limit" },
    info: { overlay: "sheet-other" },
    camera: { cash: "300", other: "200", overlay: "cam-cash" },
    offline: { ...SPLIT, net: "offline" },
    slow: { ...SPLIT, net: "slow" },
    cashonly: { cash: "500", cashProofs: pr(1, "cash") },
    cardonly: { other: "500", method: CARD, otherProofs: pr(1, "card") },
    queued: { ...SPLIT, screen: "success", net: "offline" },
    review: { ...SPLIT, screen: "review", cashProofs: pr(2, "cash") },
    success: { ...SPLIT, screen: "success" }
  };
  const S = SEEDS[Q.get("seed")] || {};
  const PROOF = Q.get("proof") !== "0";
  function App() {
    const [screen, setScreen] = useState(S.screen || "collect");
    const [cash, setCash] = useState(S.cash || "");
    const [cashProofs, setCashProofs] = useState(S.cashProofs || []);
    const [other, setOther] = useState(S.other || "");
    const [method, setMethod] = useState(S.method || "");
    const [otherProofs, setOtherProofs] = useState(S.otherProofs || []);
    const [note, setNote] = useState("");
    const [overlay, setOverlay] = useState(S.overlay || null);
    const [reqCash, setReqCash] = useState(!!S.reqCash);
    const [reqOther, setReqOther] = useState(false);
    const [reqMethod, setReqMethod] = useState(!!S.reqMethod);
    const [net, setNet] = useState(S.net || "online");
    const [driver, setDriver] = useState(S.driver || null);
    const [toast, setToast] = useState("");
    const idRef = useRef(0);
    const cashN = parseFloat(cash) || 0;
    const otherN = parseFloat(other) || 0;
    const total = cashN + otherN;
    const remaining = Math.max(0, DUE - total);
    const onlineExceeds = otherN > DUE;
    const overpaid = !onlineExceeds && total > DUE + 1e-3;
    const offline = net === "offline";
    const m = methodOf(method);
    useEffect(() => {
      if (toast) {
        const t = setTimeout(() => setToast(""), 2600);
        return () => clearTimeout(t);
      }
    }, [toast]);
    const type = (which, v) => {
      const n = parseFloat(v) || 0;
      const rest = n > 0 && DUE - n > 0 ? String(+(DUE - n).toFixed(2)) : "";
      setDriver(which);
      setReqCash(false);
      setReqOther(false);
      setReqMethod(false);
      if (which === "cash") {
        setCash(v);
        setOther(rest);
      } else {
        setOther(v);
        setCash(rest);
      }
    };
    const addProof = (which) => {
      const item = { id: ++idRef.current, kind: which === "cash" ? "cash" : m.kind };
      const list = which === "cash" ? cashProofs : otherProofs;
      if (list.length < MAX) (which === "cash" ? setCashProofs : setOtherProofs)([...list, item]);
      if (which === "cash") setReqCash(false);
      else setReqOther(false);
      setOverlay(null);
    };
    const next = () => {
      if (total <= 0) return setToast("Enter a collected amount");
      if (onlineExceeds) return setOverlay("sheet-limit");
      if (overpaid) return setToast("Exceeds the due amount");
      if (remaining > 0) return setToast(fmt(remaining) + " " + CUR + " still due");
      if (otherN > 0 && !method) {
        setReqMethod(true);
        return;
      }
      const needCash = PROOF && cashN > 0 && !cashProofs.length, needOther = PROOF && otherN > 0 && !otherProofs.length;
      setReqCash(needCash);
      setReqOther(needOther);
      if (!needCash && !needOther) setScreen("review");
    };
    const reset = () => {
      setScreen("collect");
      setCash("");
      setOther("");
      setMethod("");
      setNote("");
      setDriver(null);
      setCashProofs([]);
      setOtherProofs([]);
      setReqCash(false);
      setReqOther(false);
      setReqMethod(false);
      setOverlay(null);
      setToast("");
      setNet("online");
    };
    useEffect(() => {
      const onMsg = (e) => {
        const d = e.data;
        if (e.source !== window.parent || !d || typeof d !== "object") return;
        if (d.type === "pay-net" && ["online", "slow", "offline"].includes(d.net)) setNet(d.net);
        else if (d.type === "pay-reset") reset();
      };
      window.addEventListener("message", onMsg);
      return () => window.removeEventListener("message", onMsg);
    }, []);
    const useRest = (which) => /* @__PURE__ */ React.createElement("button", { type: "button", className: "om-btn om-btn--plain om-btn--compact cp-rest", onClick: () => type(which, String(remaining)) }, "Full amount");
    const collect = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "cp-body" }, net !== "online" && /* @__PURE__ */ React.createElement("div", { className: "om-banner om-banner--warning" }, /* @__PURE__ */ React.createElement("span", { className: "om-banner__ic" }, /* @__PURE__ */ React.createElement(Icon, { n: offline ? "offline" : "warn", s: 18 })), /* @__PURE__ */ React.createElement("span", null, offline ? "No connection. Record now, it submits when you\u2019re back online." : "Weak connection. Submitting may take longer.")), /* @__PURE__ */ React.createElement("section", { className: "om-card cp-due" }, /* @__PURE__ */ React.createElement("div", { className: "cp-line" }, /* @__PURE__ */ React.createElement("span", null, "Total due"), /* @__PURE__ */ React.createElement("span", null, "Order ", ORDER)), /* @__PURE__ */ React.createElement("div", { className: "cp-due__amt" }, fmt(DUE), " ", /* @__PURE__ */ React.createElement("small", null, CUR)), /* @__PURE__ */ React.createElement("div", { className: "om-progress" }, /* @__PURE__ */ React.createElement("i", { style: { width: Math.min(100, total / DUE * 100) + "%" } })), /* @__PURE__ */ React.createElement("div", { className: "cp-line" }, /* @__PURE__ */ React.createElement("span", null, "Collected ", /* @__PURE__ */ React.createElement("b", null, fmt(total))), total > DUE ? /* @__PURE__ */ React.createElement("span", null, "Over by ", /* @__PURE__ */ React.createElement("b", null, fmt(total - DUE))) : /* @__PURE__ */ React.createElement("span", null, "Remaining ", /* @__PURE__ */ React.createElement("b", null, fmt(remaining))))), /* @__PURE__ */ React.createElement("section", { className: "om-card cp-method" }, /* @__PURE__ */ React.createElement("header", null, /* @__PURE__ */ React.createElement("span", { className: "om-radiocard__ic" }, /* @__PURE__ */ React.createElement(Icon, { n: "cash" })), /* @__PURE__ */ React.createElement("span", { className: "om-radiocard__tx" }, /* @__PURE__ */ React.createElement("b", null, "Cash"), /* @__PURE__ */ React.createElement("span", null, "Handed over at the door")), cashN > 0 && !overpaid && (!PROOF || cashProofs.length > 0) && /* @__PURE__ */ React.createElement(Ready, null), total === 0 && useRest("cash")), /* @__PURE__ */ React.createElement(Amount, { label: "Cash amount", value: cash, onChange: (v) => type("cash", v), error: overpaid, focus: S.focus && driver === "cash" }), driver === "other" && cashN > 0 && /* @__PURE__ */ React.createElement(Assist, null, "Balance filled in for you"), overpaid && /* @__PURE__ */ React.createElement(Assist, { error: true }, "Exceeds due by ", fmt(total - DUE), " ", CUR), PROOF && cashN > 0 && !overpaid && /* @__PURE__ */ React.createElement(
      Proofs,
      {
        items: cashProofs,
        required: reqCash,
        onAdd: () => setOverlay("cam-cash"),
        onRemove: (i) => setCashProofs(cashProofs.filter((_, x) => x !== i))
      }
    )), /* @__PURE__ */ React.createElement("section", { className: "om-card cp-method" }, /* @__PURE__ */ React.createElement("header", null, /* @__PURE__ */ React.createElement("span", { className: "om-radiocard__ic" }, /* @__PURE__ */ React.createElement(Icon, { n: m.icon })), /* @__PURE__ */ React.createElement("span", { className: "om-radiocard__tx" }, /* @__PURE__ */ React.createElement("b", null, "Other method ", /* @__PURE__ */ React.createElement("button", { type: "button", className: "cp-info", onClick: () => setOverlay("sheet-other"), "aria-label": "What counts as another method?" }, /* @__PURE__ */ React.createElement(Icon, { n: "info", s: 16 }))), /* @__PURE__ */ React.createElement("span", null, "Card, bank or online")), otherN > 0 && !onlineExceeds && method && (!PROOF || otherProofs.length > 0) && /* @__PURE__ */ React.createElement(Ready, null), total === 0 && useRest("other")), /* @__PURE__ */ React.createElement("div", { className: "cp-split" }, /* @__PURE__ */ React.createElement(Amount, { label: "Other method amount", value: other, onChange: (v) => type("other", v), error: onlineExceeds }), /* @__PURE__ */ React.createElement(MethodSelect, { value: method, error: reqMethod, startOpen: S.menu, onChange: (v) => {
      setMethod(v);
      setReqMethod(false);
    } })), reqMethod && /* @__PURE__ */ React.createElement(Assist, { error: true }, "Select how it was received"), !reqMethod && driver === "cash" && otherN > 0 && /* @__PURE__ */ React.createElement(Assist, null, "Balance filled in for you"), onlineExceeds && /* @__PURE__ */ React.createElement(Assist, { error: true }, "Online can\u2019t exceed the due"), PROOF && otherN > 0 && !onlineExceeds && method && /* @__PURE__ */ React.createElement(
      Proofs,
      {
        items: otherProofs,
        required: reqOther,
        onAdd: () => setOverlay("cam-other"),
        onRemove: (i) => setOtherProofs(otherProofs.filter((_, x) => x !== i))
      }
    )), /* @__PURE__ */ React.createElement("div", { className: "om-field" }, /* @__PURE__ */ React.createElement("label", { htmlFor: "cp-note" }, "Delivery note ", /* @__PURE__ */ React.createElement("span", { className: "opt" }, "(optional)")), /* @__PURE__ */ React.createElement("textarea", { id: "cp-note", className: "om-textarea", placeholder: "Add a note", value: note, onChange: (e) => setNote(e.target.value) }))), /* @__PURE__ */ React.createElement("footer", { className: "cp-foot" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "om-btn om-btn--full", disabled: total <= 0 || reqCash || reqOther, onClick: next }, "Next")));
    const Row = ({ icon, name, items, amount }) => /* @__PURE__ */ React.createElement("div", { className: "cp-row" }, /* @__PURE__ */ React.createElement("header", null, /* @__PURE__ */ React.createElement("span", { className: "om-radiocard__ic" }, /* @__PURE__ */ React.createElement(Icon, { n: icon })), /* @__PURE__ */ React.createElement("span", { className: "om-radiocard__tx" }, /* @__PURE__ */ React.createElement("b", null, name), /* @__PURE__ */ React.createElement("span", null, PROOF ? items.length + (items.length === 1 ? " photo" : " photos") + " attached" : "No proof needed")), /* @__PURE__ */ React.createElement("b", null, fmt(amount))), items.length > 0 && /* @__PURE__ */ React.createElement("div", { className: "cp-proofs" }, items.map((p, i) => /* @__PURE__ */ React.createElement("div", { className: "cp-proof", key: p.id }, /* @__PURE__ */ React.createElement(Shot, { kind: p.kind, i })))));
    const review = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "cp-body" }, /* @__PURE__ */ React.createElement("section", { className: "om-card cp-due" }, /* @__PURE__ */ React.createElement("div", { className: "cp-line" }, /* @__PURE__ */ React.createElement("span", null, "Total collected"), /* @__PURE__ */ React.createElement("span", { className: "om-tag om-tag--green" }, "Matches the bill")), /* @__PURE__ */ React.createElement("div", { className: "cp-due__amt" }, fmt(total), " ", /* @__PURE__ */ React.createElement("small", null, CUR)), /* @__PURE__ */ React.createElement("div", { className: "cp-line" }, /* @__PURE__ */ React.createElement("span", null, "Order ", ORDER), /* @__PURE__ */ React.createElement("span", null, "Due ", /* @__PURE__ */ React.createElement("b", null, fmt(DUE))))), /* @__PURE__ */ React.createElement("div", { className: "cp-h" }, /* @__PURE__ */ React.createElement("b", null, "Payment breakdown"), /* @__PURE__ */ React.createElement("button", { type: "button", className: "om-btn om-btn--plain om-btn--compact", onClick: () => setScreen("collect") }, "Edit")), /* @__PURE__ */ React.createElement("section", { className: "om-card" }, cashN > 0 && /* @__PURE__ */ React.createElement(Row, { icon: "cash", name: "Cash", items: cashProofs, amount: cashN }), otherN > 0 && /* @__PURE__ */ React.createElement(Row, { icon: m.icon, name: method, items: otherProofs, amount: otherN })), note && /* @__PURE__ */ React.createElement("div", { className: "om-note" }, /* @__PURE__ */ React.createElement("b", null, "Note"), /* @__PURE__ */ React.createElement("br", null), note)), /* @__PURE__ */ React.createElement("footer", { className: "cp-foot" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "om-btn om-btn--line", onClick: () => setScreen("collect") }, "Back"), /* @__PURE__ */ React.createElement("button", { type: "button", className: "om-btn om-btn--full", onClick: () => setScreen("success") }, offline ? "Save offline" : "Confirm & complete")));
    const success = /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "cp-body cp-done" }, /* @__PURE__ */ React.createElement("span", { className: "cp-done__ic" }, /* @__PURE__ */ React.createElement(Icon, { n: offline ? "time" : "yes", s: 32 })), /* @__PURE__ */ React.createElement("h2", null, offline ? "Recorded offline" : "Payment collected"), /* @__PURE__ */ React.createElement("p", null, offline ? "Saved on this device. It syncs by itself when you\u2019re back online." : "Order " + ORDER + " is settled in full."), /* @__PURE__ */ React.createElement("section", { className: "om-card cp-receipt" }, /* @__PURE__ */ React.createElement("div", { className: "cp-line" }, /* @__PURE__ */ React.createElement("span", null, "Order"), /* @__PURE__ */ React.createElement("b", null, ORDER)), cashN > 0 && /* @__PURE__ */ React.createElement("div", { className: "cp-line" }, /* @__PURE__ */ React.createElement("span", null, "Cash"), /* @__PURE__ */ React.createElement("b", null, fmt(cashN), " ", CUR)), otherN > 0 && /* @__PURE__ */ React.createElement("div", { className: "cp-line" }, /* @__PURE__ */ React.createElement("span", null, method), /* @__PURE__ */ React.createElement("b", null, fmt(otherN), " ", CUR)), /* @__PURE__ */ React.createElement("div", { className: "cp-line cp-line--total" }, /* @__PURE__ */ React.createElement("span", null, "Total"), /* @__PURE__ */ React.createElement("b", null, fmt(total), " ", CUR)), /* @__PURE__ */ React.createElement("div", { className: "cp-line" }, /* @__PURE__ */ React.createElement("span", null, "Status"), offline ? /* @__PURE__ */ React.createElement("span", { className: "om-tag om-tag--orange" }, "Waiting to sync") : /* @__PURE__ */ React.createElement("span", { className: "om-tag om-tag--green" }, "Submitted")))), /* @__PURE__ */ React.createElement("footer", { className: "cp-foot" }, /* @__PURE__ */ React.createElement("button", { type: "button", className: "om-btn om-btn--full", onClick: reset }, "Back to orders")));
    return /* @__PURE__ */ React.createElement("div", { className: "cp-device" }, /* @__PURE__ */ React.createElement("div", { className: "cp-status" }, /* @__PURE__ */ React.createElement("span", null, "9:41"), /* @__PURE__ */ React.createElement("svg", { width: "62", height: "12", viewBox: "0 0 62 12", fill: "currentColor", "aria-hidden": "true" }, /* @__PURE__ */ React.createElement("g", { opacity: offline ? 0.25 : 1 }, /* @__PURE__ */ React.createElement("rect", { y: "8", width: "3", height: "4", rx: "1" }), /* @__PURE__ */ React.createElement("rect", { x: "4.5", y: "5.5", width: "3", height: "6.5", rx: "1" }), /* @__PURE__ */ React.createElement("g", { opacity: net === "online" ? 1 : 0.25 }, /* @__PURE__ */ React.createElement("rect", { x: "9", y: "3", width: "3", height: "9", rx: "1" }), /* @__PURE__ */ React.createElement("rect", { x: "13.5", width: "3", height: "12", rx: "1" }))), /* @__PURE__ */ React.createElement("rect", { x: "36.5", y: ".5", width: "21", height: "11", rx: "3", fill: "none", stroke: "currentColor", opacity: ".4" }), /* @__PURE__ */ React.createElement("rect", { x: "38", y: "2", width: "15", height: "8", rx: "1.8" }), /* @__PURE__ */ React.createElement("rect", { x: "59", y: "4", width: "1.6", height: "4", rx: ".8", opacity: ".5" }))), /* @__PURE__ */ React.createElement("div", { className: "cp-bar" }, /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => screen === "review" ? setScreen("collect") : reset(), "aria-label": "Back" }, /* @__PURE__ */ React.createElement(Icon, { n: "back" })), /* @__PURE__ */ React.createElement("h1", null, screen === "review" ? "Review collection" : "Collect payment"), /* @__PURE__ */ React.createElement("button", { type: "button", onClick: () => setOverlay("sheet-other"), "aria-label": "Help" }, /* @__PURE__ */ React.createElement(Icon, { n: "help" }))), screen === "collect" ? collect : screen === "review" ? review : success, overlay === "sheet-other" && /* @__PURE__ */ React.createElement(Sheet, { title: "Other payment method", body: "The amount received by card, bank transfer, or online payment.", onClose: () => setOverlay(null) }), overlay === "sheet-limit" && /* @__PURE__ */ React.createElement(Sheet, { title: "Online payment limit", body: "Online payments can\u2019t exceed the due amount of " + fmt(DUE) + " " + CUR + ".", onClose: () => setOverlay(null) }), overlay === "cam-cash" && /* @__PURE__ */ React.createElement(Camera, { label: "Cash", kind: "cash", count: cashProofs.length, onClose: () => setOverlay(null), onCapture: () => addProof("cash") }), overlay === "cam-other" && /* @__PURE__ */ React.createElement(Camera, { label: m.short, kind: m.kind, count: otherProofs.length, onClose: () => setOverlay(null), onCapture: () => addProof("other") }), toast && /* @__PURE__ */ React.createElement("div", { className: "om-toast om-toast--error cp-toast", role: "status" }, /* @__PURE__ */ React.createElement(Icon, { n: "info", s: 16 }), toast));
  }
  const fit = () => {
    const c = document.documentElement;
    const s = c.classList.contains("is-fill") ? innerWidth / 360 : Math.min(innerWidth / 384, innerHeight / 804, 1);
    c.style.setProperty("--scale", s.toFixed(4));
  };
  addEventListener("resize", fit);
  fit();
  ReactDOM.createRoot(document.getElementById("root")).render(/* @__PURE__ */ React.createElement(App, null));
})();
