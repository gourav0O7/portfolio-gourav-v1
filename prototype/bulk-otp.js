
/* ============================================================
   BULK OTP VERIFICATION — v2 redesign (delivery-partner app)
   The partner arrives at a stop, sees the customer + the COD
   they must collect, and verifies every parcel for that stop
   with a SINGLE OTP. All parcels are pre-selected (the common
   case = hand over everything); deselect to do a partial drop.
   Per-parcel status + partial delivery preserved.
   Seed/static API (?seed=…&static=1) freezes frames for the
   case-study filmstrip.
   ============================================================ */
(function () {
  'use strict';

  // icons from omniful-ds/icons/icon-data.js
  var I = {
    back: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 5.333 10.667 L 0 5.333 L 5.333 0 L 6.033 0.7 L 1.9 4.833 L 10.667 4.833 L 10.667 5.833 L 1.9 5.833 L 6.033 9.967 L 5.333 10.667 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 2.667 2.667)"/></svg>',
    x: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 4.35 5.05 L 0.85 8.55 C 0.75 8.65 0.633 8.7 0.5 8.7 C 0.367 8.7 0.25 8.65 0.15 8.55 C 0.05 8.45 0 8.333 0 8.2 C 0 8.067 0.05 7.95 0.15 7.85 L 3.65 4.35 L 0.15 0.85 C 0.05 0.75 0 0.633 0 0.5 C 0 0.367 0.05 0.25 0.15 0.15 C 0.25 0.05 0.367 0 0.5 0 C 0.633 0 0.75 0.05 0.85 0.15 L 4.35 3.65 L 7.85 0.15 C 7.95 0.05 8.067 0 8.2 0 C 8.333 0 8.45 0.05 8.55 0.15 C 8.65 0.25 8.7 0.367 8.7 0.5 C 8.7 0.633 8.65 0.75 8.55 0.85 L 5.05 4.35 L 8.55 7.85 C 8.65 7.95 8.7 8.067 8.7 8.2 C 8.7 8.333 8.65 8.45 8.55 8.55 C 8.45 8.65 8.333 8.7 8.2 8.7 C 8.067 8.7 7.95 8.65 7.85 8.55 L 4.35 5.05 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 3.650 3.650)"/></svg>',
    help: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 6.825 10.654 C 7.008 10.654 7.165 10.589 7.295 10.458 C 7.425 10.328 7.49 10.171 7.49 9.986 C 7.49 9.801 7.425 9.644 7.295 9.516 C 7.165 9.387 7.007 9.323 6.823 9.323 C 6.639 9.323 6.482 9.387 6.353 9.516 C 6.224 9.644 6.16 9.801 6.16 9.988 C 6.16 10.171 6.224 10.328 6.354 10.458 C 6.483 10.589 6.64 10.654 6.825 10.654 Z M 6.21 8.22 L 7.253 8.22 C 7.253 7.937 7.289 7.675 7.361 7.437 C 7.433 7.198 7.654 6.925 8.024 6.62 C 8.363 6.341 8.605 6.062 8.748 5.781 C 8.891 5.5 8.962 5.19 8.962 4.852 C 8.962 4.256 8.773 3.778 8.394 3.418 C 8.015 3.059 7.509 2.879 6.874 2.879 C 6.322 2.879 5.833 3.02 5.407 3.303 C 4.981 3.586 4.671 3.972 4.476 4.461 L 5.424 4.817 C 5.548 4.504 5.731 4.261 5.972 4.09 C 6.212 3.92 6.491 3.834 6.808 3.834 C 7.161 3.834 7.449 3.932 7.672 4.127 C 7.896 4.322 8.007 4.575 8.007 4.885 C 8.007 5.12 7.937 5.344 7.797 5.558 C 7.656 5.772 7.454 5.989 7.189 6.209 C 6.861 6.493 6.616 6.78 6.453 7.072 C 6.291 7.363 6.21 7.746 6.21 8.22 Z M 6.767 13.537 C 5.839 13.537 4.964 13.36 4.141 13.005 C 3.318 12.651 2.599 12.167 1.985 11.552 C 1.37 10.937 0.886 10.219 0.531 9.396 C 0.177 8.573 0 7.698 0 6.771 C 0 5.832 0.177 4.952 0.531 4.129 C 0.886 3.305 1.37 2.589 1.984 1.98 C 2.598 1.371 3.317 0.889 4.14 0.533 C 4.963 0.178 5.838 0 6.765 0 C 7.704 0 8.585 0.178 9.409 0.533 C 10.232 0.888 10.948 1.37 11.557 1.979 C 12.166 2.588 12.648 3.304 13.004 4.127 C 13.359 4.95 13.537 5.831 13.537 6.77 C 13.537 7.698 13.359 8.573 13.003 9.396 C 12.648 10.219 12.166 10.938 11.557 11.552 C 10.947 12.167 10.231 12.651 9.409 13.005 C 8.586 13.36 7.705 13.537 6.767 13.537 Z M 6.766 12.401 C 8.333 12.401 9.664 11.852 10.757 10.755 C 11.85 9.658 12.397 8.33 12.397 6.77 C 12.397 5.203 11.85 3.873 10.757 2.78 C 9.664 1.686 8.333 1.14 6.764 1.14 C 5.207 1.14 3.879 1.686 2.782 2.78 C 1.684 3.873 1.135 5.204 1.135 6.772 C 1.135 8.33 1.684 9.657 2.781 10.755 C 3.879 11.852 5.207 12.401 6.766 12.401 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 1.234 1.230)"/></svg>',
    phone: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 11.25 12 C 9.894 12 8.547 11.667 7.208 11 C 5.869 10.333 4.667 9.467 3.6 8.4 C 2.533 7.333 1.667 6.131 1 4.792 C 0.333 3.453 0 2.106 0 0.75 C 0 0.536 0.071 0.357 0.214 0.214 C 0.357 0.071 0.536 0 0.75 0 L 3.083 0 C 3.235 0 3.37 0.053 3.488 0.158 C 3.607 0.264 3.683 0.406 3.717 0.583 L 4.167 2.683 C 4.189 2.839 4.186 2.981 4.158 3.108 C 4.131 3.236 4.072 3.344 3.983 3.433 L 2.317 5.117 C 2.939 6.15 3.636 7.05 4.408 7.817 C 5.181 8.583 6.056 9.233 7.033 9.767 L 8.617 8.133 C 8.728 8.011 8.856 7.925 9 7.875 C 9.144 7.825 9.289 7.817 9.433 7.85 L 11.417 8.283 C 11.587 8.321 11.727 8.405 11.836 8.536 C 11.945 8.668 12 8.822 12 9 L 12 11.25 C 12 11.464 11.929 11.643 11.786 11.786 C 11.643 11.929 11.464 12 11.25 12 Z M 1.817 4.2 L 3.167 2.833 L 2.783 1 L 1 1 C 1 1.433 1.067 1.908 1.2 2.425 C 1.333 2.942 1.539 3.533 1.817 4.2 Z M 7.967 10.25 C 8.422 10.461 8.917 10.633 9.45 10.767 C 9.983 10.9 10.5 10.978 11 11 L 11 9.217 L 9.283 8.867 L 7.967 10.25 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 2 2)"/></svg>',
    tick: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 5.683 9.7 L 10.4 4.983 L 9.633 4.233 L 5.683 8.183 L 3.683 6.183 L 2.933 6.933 L 5.683 9.7 Z M 6.667 13.333 C 5.756 13.333 4.894 13.158 4.083 12.808 C 3.272 12.458 2.564 11.981 1.958 11.375 C 1.353 10.769 0.875 10.061 0.525 9.25 C 0.175 8.439 0 7.578 0 6.667 C 0 5.744 0.175 4.878 0.525 4.067 C 0.875 3.256 1.353 2.55 1.958 1.95 C 2.564 1.35 3.272 0.875 4.083 0.525 C 4.894 0.175 5.756 0 6.667 0 C 7.589 0 8.456 0.175 9.267 0.525 C 10.078 0.875 10.783 1.35 11.383 1.95 C 11.983 2.55 12.458 3.256 12.808 4.067 C 13.158 4.878 13.333 5.744 13.333 6.667 C 13.333 7.578 13.158 8.439 12.808 9.25 C 12.458 10.061 11.983 10.769 11.383 11.375 C 10.783 11.981 10.078 12.458 9.267 12.808 C 8.456 13.158 7.589 13.333 6.667 13.333 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 1.333 1.333)"/></svg>',
    yes: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 3.517 7.433 C 3.45 7.433 3.389 7.422 3.333 7.4 C 3.278 7.378 3.222 7.339 3.167 7.283 L 0.15 4.267 C 0.05 4.167 0 4.044 0 3.9 C 0 3.756 0.05 3.633 0.15 3.533 C 0.25 3.433 0.367 3.383 0.5 3.383 C 0.633 3.383 0.75 3.433 0.85 3.533 L 3.517 6.2 L 9.567 0.15 C 9.667 0.05 9.786 0 9.925 0 C 10.064 0 10.183 0.05 10.283 0.15 C 10.383 0.25 10.433 0.369 10.433 0.508 C 10.433 0.647 10.383 0.767 10.283 0.867 L 3.867 7.283 C 3.811 7.339 3.756 7.378 3.7 7.4 C 3.644 7.422 3.583 7.433 3.517 7.433 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 2.783 4.267)"/></svg>',
    box: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 1.135 3.01 L 1.135 11.068 L 11.064 11.068 L 11.064 3.01 L 8.822 3.01 L 8.822 8.718 L 6.1 7.357 L 3.381 8.718 L 3.381 3.01 L 1.135 3.01 Z M 1.135 12.203 C 0.821 12.203 0.553 12.093 0.331 11.872 C 0.11 11.651 0 11.383 0 11.068 L 0 2.395 C 0 2.269 0.02 2.147 0.06 2.029 C 0.1 1.911 0.159 1.803 0.237 1.703 L 1.186 0.424 C 1.288 0.288 1.417 0.184 1.574 0.11 C 1.731 0.037 1.896 0 2.07 0 L 10.117 0 C 10.288 0 10.452 0.037 10.609 0.11 C 10.766 0.184 10.895 0.288 10.996 0.424 L 11.967 1.703 C 12.042 1.803 12.1 1.911 12.141 2.029 C 12.183 2.147 12.203 2.269 12.203 2.395 L 12.203 11.068 C 12.203 11.383 12.092 11.651 11.871 11.872 C 11.649 12.093 11.38 12.203 11.064 12.203 L 1.135 12.203 Z M 1.487 1.902 L 10.696 1.902 L 10.089 1.136 L 2.087 1.136 L 1.487 1.902 Z M 4.489 3.01 L 4.489 6.926 L 6.1 6.12 L 7.714 6.926 L 7.714 3.01 L 4.489 3.01 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 1.900 1.896)"/></svg>',
    pin: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 5.335 6.5 C 5.656 6.5 5.931 6.386 6.158 6.157 C 6.386 5.928 6.5 5.653 6.5 5.332 C 6.5 5.011 6.386 4.736 6.157 4.508 C 5.928 4.281 5.653 4.167 5.332 4.167 C 5.011 4.167 4.736 4.281 4.508 4.51 C 4.281 4.739 4.167 5.014 4.167 5.335 C 4.167 5.656 4.281 5.931 4.51 6.158 C 4.739 6.386 5.014 6.5 5.335 6.5 Z M 5.333 12.017 C 6.811 10.672 7.903 9.453 8.608 8.358 C 9.314 7.264 9.667 6.3 9.667 5.467 C 9.667 4.158 9.248 3.086 8.412 2.252 C 7.575 1.417 6.549 1 5.333 1 C 4.118 1 3.091 1.417 2.255 2.252 C 1.418 3.086 1 4.158 1 5.467 C 1 6.3 1.361 7.264 2.083 8.358 C 2.806 9.453 3.889 10.672 5.333 12.017 Z M 5.333 13.333 C 3.544 11.811 2.208 10.397 1.325 9.092 C 0.442 7.786 0 6.578 0 5.467 C 0 3.8 0.536 2.472 1.608 1.483 C 2.681 0.494 3.922 0 5.333 0 C 6.744 0 7.986 0.494 9.058 1.483 C 10.131 2.472 10.667 3.8 10.667 5.467 C 10.667 6.578 10.225 7.786 9.342 9.092 C 8.458 10.397 7.122 11.811 5.333 13.333 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 2.667 1.333)"/></svg>',
    refresh: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 5.333 10.667 C 3.856 10.667 2.597 10.147 1.558 9.108 C 0.519 8.069 0 6.811 0 5.333 C 0 3.856 0.519 2.597 1.558 1.558 C 2.597 0.519 3.856 0 5.333 0 C 6.278 0 7.106 0.192 7.817 0.575 C 8.528 0.958 9.144 1.483 9.667 2.15 L 9.667 0 L 10.667 0 L 10.667 4.233 L 6.433 4.233 L 6.433 3.233 L 9.233 3.233 C 8.811 2.567 8.272 2.028 7.617 1.617 C 6.961 1.206 6.2 1 5.333 1 C 4.122 1 3.097 1.419 2.258 2.258 C 1.419 3.097 1 4.122 1 5.333 C 1 6.544 1.419 7.569 2.258 8.408 C 3.097 9.247 4.122 9.667 5.333 9.667 C 6.256 9.667 7.1 9.403 7.867 8.875 C 8.633 8.347 9.167 7.65 9.467 6.783 L 10.5 6.783 C 10.178 7.95 9.539 8.889 8.583 9.6 C 7.628 10.311 6.544 10.667 5.333 10.667 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 2.667 2.667)"/></svg>',
    warn: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 0 12.667 L 7.333 0 L 14.667 12.667 L 0 12.667 Z M 1.733 11.667 L 12.933 11.667 L 7.333 2 L 1.733 11.667 Z M 7.403 10.717 C 7.545 10.717 7.664 10.668 7.758 10.572 C 7.853 10.476 7.9 10.356 7.9 10.214 C 7.9 10.071 7.852 9.953 7.755 9.858 C 7.659 9.764 7.54 9.717 7.397 9.717 C 7.255 9.717 7.136 9.765 7.042 9.861 C 6.947 9.958 6.9 10.077 6.9 10.22 C 6.9 10.362 6.948 10.481 7.045 10.575 C 7.141 10.669 7.26 10.717 7.403 10.717 Z M 6.9 8.867 L 7.9 8.867 L 7.9 5.133 L 6.9 5.133 L 6.9 8.867 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 0.667 1.333)"/></svg>',
    info: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 6.217 10 L 7.217 10 L 7.217 6 L 6.217 6 L 6.217 10 Z M 6.666 4.767 C 6.822 4.767 6.953 4.716 7.058 4.613 C 7.164 4.511 7.217 4.384 7.217 4.233 C 7.217 4.073 7.164 3.938 7.059 3.83 C 6.953 3.721 6.823 3.667 6.667 3.667 C 6.511 3.667 6.381 3.721 6.275 3.83 C 6.169 3.938 6.117 4.073 6.117 4.233 C 6.117 4.384 6.169 4.511 6.275 4.613 C 6.38 4.716 6.511 4.767 6.666 4.767 Z M 6.671 13.333 C 5.752 13.333 4.888 13.158 4.079 12.808 C 3.271 12.458 2.564 11.981 1.958 11.375 C 1.353 10.769 0.875 10.062 0.525 9.253 C 0.175 8.443 0 7.579 0 6.658 C 0 5.738 0.175 4.873 0.525 4.064 C 0.875 3.255 1.353 2.55 1.958 1.95 C 2.564 1.35 3.271 0.875 4.081 0.525 C 4.89 0.175 5.755 0 6.675 0 C 7.595 0 8.46 0.175 9.269 0.525 C 10.079 0.875 10.783 1.35 11.383 1.95 C 11.983 2.55 12.458 3.256 12.808 4.067 C 13.158 4.878 13.333 5.743 13.333 6.662 C 13.333 7.581 13.158 8.445 12.808 9.254 C 12.458 10.062 11.983 10.768 11.383 11.372 C 10.783 11.975 10.078 12.453 9.267 12.805 C 8.456 13.157 7.59 13.333 6.671 13.333 Z M 6.675 12.333 C 8.247 12.333 9.583 11.781 10.683 10.675 C 11.783 9.569 12.333 8.231 12.333 6.658 C 12.333 5.086 11.784 3.75 10.686 2.65 C 9.589 1.55 8.249 1 6.667 1 C 5.1 1 3.764 1.549 2.658 2.647 C 1.553 3.745 1 5.085 1 6.667 C 1 8.233 1.553 9.569 2.658 10.675 C 3.764 11.781 5.103 12.333 6.675 12.333 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 1.333 1.333)"/></svg>',
    clock: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 7 13.233 C 10.442 13.233 13.233 10.442 13.233 7 C 13.233 3.558 10.442 0.767 7 0.767 C 3.558 0.767 0.767 3.558 0.767 7 C 0.767 10.442 3.558 13.233 7 13.233 Z M 7 14 C 10.866 14 14 10.866 14 7 C 14 3.134 10.866 0 7 0 C 3.134 0 0 3.134 0 7 C 0 10.866 3.134 14 7 14 Z" fill="currentColor" fill-rule="evenodd" transform="matrix(1 0 0 1 1 1)"/><path d="M 2.877 0 C 3.089 0 3.26 0.172 3.26 0.384 L 3.26 3.794 C 3.26 3.941 3.204 4.082 3.104 4.189 L 0.663 6.783 C 0.518 6.938 0.275 6.945 0.121 6.8 C -0.034 6.655 -0.041 6.412 0.104 6.258 L 2.493 3.718 L 2.493 0.384 C 2.493 0.172 2.665 0 2.877 0 Z" fill="currentColor" fill-rule="evenodd" transform="matrix(1 0 0 1 5.219 4.068)"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M 1.808 19.5 C 1.309 19.5 0.883 19.323 0.53 18.97 C 0.177 18.617 0 18.191 0 17.692 L 0 8.308 C 0 7.809 0.177 7.383 0.53 7.03 C 0.883 6.677 1.309 6.5 1.808 6.5 L 3 6.5 L 3 4.5 C 3 3.251 3.438 2.189 4.314 1.313 C 5.189 0.438 6.251 0 7.5 0 C 8.749 0 9.811 0.438 10.687 1.313 C 11.562 2.189 12 3.251 12 4.5 L 12 6.5 L 13.192 6.5 C 13.691 6.5 14.117 6.677 14.47 7.03 C 14.823 7.383 15 7.809 15 8.308 L 15 17.692 C 15 18.191 14.823 18.617 14.47 18.97 C 14.117 19.323 13.691 19.5 13.192 19.5 L 1.808 19.5 Z M 1.808 18 L 13.192 18 C 13.282 18 13.356 17.971 13.413 17.913 C 13.471 17.856 13.5 17.782 13.5 17.692 L 13.5 8.308 C 13.5 8.218 13.471 8.144 13.413 8.087 C 13.356 8.029 13.282 8 13.192 8 L 1.808 8 C 1.718 8 1.644 8.029 1.587 8.087 C 1.529 8.144 1.5 8.218 1.5 8.308 L 1.5 17.692 C 1.5 17.782 1.529 17.856 1.587 17.913 C 1.644 17.971 1.718 18 1.808 18 Z M 7.5 14.75 C 7.986 14.75 8.399 14.58 8.74 14.239 C 9.08 13.899 9.25 13.486 9.25 13 C 9.25 12.514 9.08 12.101 8.74 11.761 C 8.399 11.42 7.986 11.25 7.5 11.25 C 7.014 11.25 6.601 11.42 6.261 11.761 C 5.92 12.101 5.75 12.514 5.75 13 C 5.75 13.486 5.92 13.899 6.261 14.239 C 6.601 14.58 7.014 14.75 7.5 14.75 Z M 4.5 6.5 L 10.5 6.5 L 10.5 4.5 C 10.5 3.667 10.208 2.958 9.625 2.375 C 9.042 1.792 8.333 1.5 7.5 1.5 C 6.667 1.5 5.958 1.792 5.375 2.375 C 4.792 2.958 4.5 3.667 4.5 4.5 L 4.5 6.5 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 4.500 2)"/></svg>',
    block: '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M 6.667 13.333 C 5.744 13.333 4.878 13.158 4.067 12.808 C 3.256 12.458 2.55 11.983 1.95 11.383 C 1.35 10.783 0.875 10.078 0.525 9.267 C 0.175 8.456 0 7.589 0 6.667 C 0 5.744 0.175 4.878 0.525 4.067 C 0.875 3.256 1.35 2.55 1.95 1.95 C 2.55 1.35 3.256 0.875 4.067 0.525 C 4.878 0.175 5.744 0 6.667 0 C 7.589 0 8.456 0.175 9.267 0.525 C 10.078 0.875 10.783 1.35 11.383 1.95 C 11.983 2.55 12.458 3.256 12.808 4.067 C 13.158 4.878 13.333 5.744 13.333 6.667 C 13.333 7.589 13.158 8.456 12.808 9.267 C 12.458 10.078 11.983 10.783 11.383 11.383 C 10.783 11.983 10.078 12.458 9.267 12.808 C 8.456 13.158 7.589 13.333 6.667 13.333 Z M 6.667 12.333 C 8.249 12.333 9.589 11.784 10.686 10.686 C 11.784 9.589 12.333 8.249 12.333 6.667 C 12.333 5.993 12.217 5.344 11.983 4.719 C 11.75 4.095 11.422 3.528 11 3.017 L 3.017 11 C 3.517 11.433 4.081 11.764 4.708 11.992 C 5.336 12.219 5.989 12.333 6.667 12.333 Z M 2.35 10.317 L 10.317 2.35 C 9.806 1.917 9.238 1.583 8.614 1.35 C 7.99 1.117 7.341 1 6.667 1 C 5.085 1 3.745 1.549 2.647 2.647 C 1.549 3.745 1 5.085 1 6.667 C 1 7.345 1.122 7.997 1.367 8.625 C 1.611 9.253 1.939 9.817 2.35 10.317 Z" fill="currentColor" fill-rule="nonzero" transform="matrix(1 0 0 1 1.333 1.333)"/></svg>',
    // phone status bar (OS chrome, not part of the design system)
    wifi: '<svg viewBox="0 0 18 14" fill="currentColor"><path d="M9 0c3.38 0 6.49 1.12 9 3.02L9 14 0 3.01C2.5 1.12 5.62 0 9 0z"/></svg>',
    cell: '<svg viewBox="0 0 18 12" fill="currentColor"><rect y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" width="3" height="12" rx="1"/></svg>',
    batt: '<svg viewBox="0 0 26 12" fill="none"><rect x=".5" y=".5" width="22" height="11" rx="3" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="17" height="8" rx="1.6" fill="currentColor"/><rect x="24" y="4" width="2" height="4" rx="1" fill="currentColor" opacity=".5"/></svg>'
  };

  var PARAMS = new URLSearchParams(location.search);
  var SEED = PARAMS.get('seed') || '';
  var STATIC = PARAMS.get('static') === '1';
  var EMBED = PARAMS.get('embed') === '1';
  if (EMBED) document.documentElement.classList.add('is-embed');
  var BARE = PARAMS.get('bare') === '1';
  if (BARE) document.documentElement.classList.add('is-bare');
  var FILL = PARAMS.get('fill') === '1';
  if (FILL) document.documentElement.classList.add('is-static', 'is-fill');

  var ROOT = document.getElementById('app');

  var CUSTOMER = { name:'Noura Al-Qahtani', initials:'NQ', addr:'Flat 402, Al Olaya, Riyadh', phoneMask:'+966 ••• •4324' };

  // ---- parcel model (all pre-selected by default = hand over everything) ----
  function freshPkgs(){
    return [
      { awb:'ON488705168', size:'Medium box · 1.2 kg', verified:false, selected:true },
      { awb:'ON488705169', size:'Small parcel · 0.4 kg', verified:false, selected:true },
      { awb:'ON488705170', size:'Medium box · 2.0 kg', verified:false, selected:true },
      { awb:'ON488705171', size:'Envelope · 0.1 kg', verified:false, selected:true },
      { awb:'ON488705172', size:'Large box · 4.6 kg', verified:false, selected:true }
    ];
  }
  var pkgs = freshPkgs();
  var net = 'online';      // online | slow | offline   (live network simulator)
  var booting = false;     // true = slow-connection skeleton on load
  var sheet = null;        // null | 'otp' | 'success'
  var otpVal = ['','','',''];
  var otpError = '';
  var otpStatus = 'idle';  // idle | sending | sendfail | verifying | locked | expired
  var attempts = 3;        // remaining OTP attempts before lockout
  var lockLeft = 0;        // lockout countdown (s)
  var resendLeft = 30;
  var lastVerifiedCount = 0;
  var resendTimer = null, lockTimer = null, expiryTimer = null, sendTimer = null;

  // ---- seed presets (freeze any screen for the case study) ----
  function applySeed(){
    switch (SEED){
      case 'select':    pkgs[3].selected=false; pkgs[4].selected=false; break;
      case 'empty':     pkgs=[]; break;
      case 'offline':   net='offline'; break;
      case 'slow':      net='slow'; booting=true; break;
      case 'otp':       sheet='otp'; otpStatus='idle'; break;
      case 'sending':   sheet='otp'; otpStatus='sending'; net='slow'; break;
      case 'sendfail':  sheet='otp'; otpStatus='sendfail'; net='offline'; break;
      case 'typed':     sheet='otp'; otpStatus='idle'; otpVal=['4','8','1','9']; break;
      case 'verifying': sheet='otp'; otpStatus='verifying'; otpVal=['4','8','1','9']; break;
      case 'error':     sheet='otp'; otpStatus='idle'; otpVal=['4','8','1','2']; attempts=2; otpError='Wrong OTP'; break;
      case 'locked':    sheet='otp'; otpStatus='locked'; attempts=0; lockLeft=28; break;
      case 'expired':   sheet='otp'; otpStatus='expired'; break;
      case 'verified':  [0,1,2].forEach(function(i){ pkgs[i].verified=true; pkgs[i].selected=false; }); break;
      case 'done':      pkgs.forEach(function(p){ p.verified=true; p.selected=false; }); break;
      case 'success':   pkgs.forEach(function(p){ p.verified=true; p.selected=false; }); lastVerifiedCount=pkgs.length; sheet='success'; break;
      case 'longname':  CUSTOMER={ name:'Abdulrahman Al-Muhaisen', initials:'AM', addr:'Villa 27B, King Abdullah Rd, Al Yasmin District, near Granada Mall, Riyadh 13322', phoneMask:'+966 ••• •4324' }; break;
    }
  }

  // ---- helpers ----
  function verifiedCount(){ return pkgs.filter(function(p){return p.verified;}).length; }
  function selected(){ return pkgs.filter(function(p){return p.selected && !p.verified;}); }
  function selectableCount(){ return pkgs.filter(function(p){return !p.verified;}).length; }
  function parcels(n){ return n + (n===1 ? ' parcel' : ' parcels'); }
  function first(){ return CUSTOMER.name.split(' ')[0]; }

  function showToast(msg){
    var t = document.createElement('div'); t.className='om-toast om-toast--success toast';
    t.innerHTML = I.tick + '<span>'+msg+'</span>';
    ROOT.querySelector('.screen').appendChild(t);
    setTimeout(function(){ t.remove(); }, 2200);
  }

  // ---- render (om-* classes come from omniful-ds/components.css) ----
  function render(){
    var vc = verifiedCount();
    var selCount = selected().length;
    var inner;
    if (booting){
      inner = appbar() + customer() + skeleton();
    } else if (pkgs.length===0){
      inner = appbar() + emptyState();
    } else {
      inner = appbar() + banner() + customer() + listhead(vc, selCount) + list() + actionbar(vc, selCount);
    }
    ROOT.innerHTML = '<div class="screen">' + statusbar() + inner + overlay() + '</div>';
    wire();
  }

  function statusbar(){
    var n = net==='offline' ? '<span class="sb-off">No service</span>'
      : net==='slow' ? '<span class="sb-weak">'+I.cell+'</span>'
      : I.cell+I.wifi;
    return '<div class="statusbar"><span class="t">9:41</span>'+n+I.batt+'</div>';
  }
  function banner(){
    if (net==='offline'){
      return '<div class="om-banner om-banner--error netbanner"><span class="om-banner__ic">'+I.block+'</span>'+
        '<span><b>You\u2019re offline</b><br>Verification needs a connection.</span>'+
        '<button class="om-btn om-btn--line om-btn--compact netbanner__btn" data-act="retrynet">Retry</button></div>';
    }
    if (net==='slow'){
      return '<div class="om-banner om-banner--warning netbanner"><span class="om-banner__ic">'+I.warn+'</span>'+
        '<span><b>Slow connection</b><br>Sending and verifying may take longer.</span></div>';
    }
    return '';
  }
  function skeleton(){
    var row = '<div class="parcel"><span class="om-skel sk-check"></span>'+
      '<span class="parcel__info"><span class="om-skel sk-a"></span><span class="om-skel sk-b"></span></span>'+
      '<span class="om-skel sk-tag"></span></div>';
    return '<div class="listhead"><span class="listhead__sub">Loading parcels for this stop\u2026</span></div>'+
      '<div class="list">'+row+row+row+row+row+'</div><div class="spacer"></div>';
  }
  function emptyState(){
    return '<div class="fullstate"><div class="om-empty"><div class="om-empty__ic">'+I.box+'</div>'+
      '<b>No parcels for this stop</b>'+
      '<p>Everything assigned to '+first()+' has been handled. Head to your next stop on the route.</p>'+
      '<button class="om-btn om-btn--secondary" data-act="close">Back to route</button></div></div>';
  }
  function appbar(){
    return '<div class="appbar"><button class="appbar__ic" data-act="close" aria-label="Back">'+I.back+'</button>'+
      '<b>Verify &amp; Deliver</b>'+
      '<button class="appbar__ic" data-act="help" aria-label="Help">'+I.help+'</button></div>';
  }
  function customer(){
    return '<div class="cust"><span class="om-avatar om-avatar--48">'+CUSTOMER.initials+'</span>'+
      '<div class="cust__info"><b>'+CUSTOMER.name+'</b><span>'+CUSTOMER.addr+'</span></div>'+
      '<button class="om-iconbtn cust__call" data-act="call" aria-label="Call customer">'+I.phone+'</button></div>';
  }
  function listhead(vc, selCount){
    var canSelect = selectableCount();
    if (canSelect===0){
      return '<div class="listhead"><b>'+parcels(pkgs.length)+'</b><span class="om-tag om-tag--green">All verified</span></div>';
    }
    var allSel = selCount===canSelect;
    var note = vc>0 ? vc+' of '+pkgs.length+' verified' : selCount+' of '+pkgs.length+' selected';
    return '<div class="listhead"><div><b>'+parcels(pkgs.length)+'</b><span class="listhead__sub">'+note+'</span></div>'+
      '<button class="om-btn om-btn--plain om-btn--compact" data-act="selall">'+(allSel?'Deselect all':'Select all')+'</button></div>';
  }
  function list(){
    return '<div class="list">'+pkgs.map(function(p, i){
      var on = p.verified || p.selected;
      return '<div class="parcel '+(p.verified?'is-verified':'')+'" '+(p.verified?'':'data-act="toggle" data-i="'+i+'"')+'>'+
        '<span class="om-check '+(on?'is-checked':'')+(p.verified?' is-disabled':'')+'"><span class="box">'+I.yes+'</span></span>'+
        '<span class="parcel__info"><b>'+p.awb+'</b><span>'+p.size+'</span></span>'+
        (p.verified ? '<span class="om-tag om-tag--green">Verified</span>' : '<span class="om-tag om-tag--grey">Pending</span>')+
      '</div>';
    }).join('')+'</div><div class="spacer"></div>';
  }
  function actionbar(vc, selCount){
    var btn;
    if (selCount>0){
      btn = net==='offline'
        ? '<button class="om-btn om-btn--full" disabled>Reconnect to send the OTP</button>'
        : '<button class="om-btn om-btn--full" data-act="openotp">Verify '+parcels(selCount)+' with one OTP</button>';
    } else if (vc===0){
      btn = '<button class="om-btn om-btn--full" disabled>Select parcels to verify</button>';
    } else {
      btn = '<button class="om-btn om-btn--full" data-act="deliver">Deliver '+(vc<pkgs.length ? vc+' of '+pkgs.length : parcels(vc))+'</button>';
    }
    return '<div class="actionbar">'+btn+'</div>';
  }

  // ---- bottom sheets ----
  function overlay(){
    if (!sheet) return '';
    return '<div class="overlay"><div class="scrim" '+(sheet==='success'?'':'data-act="closesheet"')+'></div>'+
      '<div class="sheet">'+(sheet==='success' ? successSheet() : otpSheet())+'</div></div>';
  }
  function sheetHead(title, sub){
    return '<div class="sheet__head"><div><b>'+title+'</b><span>'+sub+'</span></div>'+
      '<button class="om-xbtn" data-act="closesheet" aria-label="Close">'+I.x+'</button></div>';
  }
  function stateSheet(o){
    return '<div class="sheet__state"><div class="om-empty__ic">'+o.icon+'</div>'+
      (o.tag||'')+'<b>'+o.title+'</b><p>'+o.text+'</p></div>'+
      '<div class="sheet__actions">'+(o.primary||'')+
      (o.cancel===false ? '' : '<button class="om-btn om-btn--plain om-btn--full" data-act="closesheet">Cancel</button>')+'</div>';
  }
  function primary(act, label){ return '<button class="om-btn om-btn--full" data-act="'+act+'">'+label+'</button>'; }

  function otpSheet(){
    var sel = selected();
    if (otpStatus==='sending'){
      return stateSheet({ icon:'<span class="om-spin sheet__spin"></span>', title:'Sending a code to '+CUSTOMER.phoneMask,
        text: net==='slow' ? 'Slow connection, this may take a few seconds.' : 'This will only take a moment.' });
    }
    if (otpStatus==='sendfail'){
      return stateSheet({ icon:I.block, tag:'<span class="om-tag om-tag--red">No connection</span>', title:'Couldn\u2019t send OTP',
        text:'We couldn\u2019t reach the network to send the code. Reconnect and try again, nothing has been delivered yet.',
        primary:primary('retrysend', 'Try again') });
    }
    if (otpStatus==='locked'){
      return stateSheet({ icon:I.lock, tag:'<span class="om-tag om-tag--red">Verification locked</span>', title:'Too many incorrect codes',
        text:'For the customer\u2019s security, verification is paused. Try again in <strong class="lockt">00:'+('0'+lockLeft).slice(-2)+'</strong>, or call them to confirm the code.',
        primary:primary('call', I.phone+'Call '+first()) });
    }
    if (otpStatus==='expired'){
      return stateSheet({ icon:I.clock, tag:'<span class="om-tag om-tag--orange">OTP expired</span>', title:'This code is no longer valid',
        text:'OTPs expire after a few minutes for security. Send '+first()+' a fresh one to continue.',
        primary:primary('resendnew', 'Send new OTP') });
    }

    // entry (idle | verifying | error)
    var verifying = otpStatus==='verifying';
    var resendOn = resendLeft<=0;
    var next = otpVal.indexOf('');
    var cells = otpVal.map(function(v,i){
      var cls = v ? 'is-filled' : (STATIC && i===next ? 'is-focus' : '');
      return '<input class="om-otp__d '+cls+'" inputmode="numeric" maxlength="1" aria-label="Digit '+(i+1)+'" data-otp="'+i+'" value="'+v+'" '+(verifying?'disabled':'')+'/>';
    }).join('');
    return sheetHead('Enter delivery OTP', 'Sent to '+CUSTOMER.phoneMask)+
      '<div class="sheet__body">'+
        '<div class="covers"><span>This code covers '+parcels(sel.length)+'</span><div>'+
          sel.map(function(p){ return '<span class="om-tag om-tag--blue">'+p.awb.slice(-4)+'</span>'; }).join('')+'</div></div>'+
        '<div class="om-otp '+(otpError?'is-error':'')+'">'+cells+'</div>'+
        '<div class="resend">'+
          (otpError
            ? '<span class="resend__err">'+otpError+(attempts<3 ? ' · '+attempts+' attempt'+(attempts===1?'':'s')+' left' : '')+'</span>'
            : '<span>Didn\u2019t get the code?</span>')+
          '<span class="sec"'+(resendOn||otpError?' style="display:none"':'')+'>Resend in 0:'+('0'+resendLeft).slice(-2)+'</span>'+
          '<button class="link '+(resendOn||otpError?'on':'')+'" data-act="resend">Resend OTP</button></div>'+
        '<p class="finalnote">Once verified, these parcels are marked delivered and can\u2019t be cancelled.</p>'+
      '</div>'+
      '<div class="sheet__actions"><button class="om-btn om-btn--full '+(verifying?'om-btn--loading':'')+'" data-act="validate"'+(next>-1?' disabled':'')+'>'+
        (verifying?'<span class="om-spin"></span>Verifying\u2026':'Verify &amp; mark delivered')+'</button></div>';
  }
  function successSheet(){
    var allDone = verifiedCount()===pkgs.length;
    return stateSheet({ icon:I.tick, tag:'<span class="om-tag om-tag--green">Verified</span>',
      title: allDone ? 'All '+parcels(pkgs.length)+' verified' : parcels(lastVerifiedCount)+' verified',
      text: allDone
        ? 'Every parcel for '+first()+' is verified. Hand them over to complete the delivery.'
        : 'Hand them over now, or verify the rest to deliver everything together.',
      primary: primary('closesuccess', 'Got it'), cancel:false });
  }

  // ---- timers ----
  function clearAllTimers(){ [resendTimer, lockTimer, expiryTimer, sendTimer].forEach(function(t){ clearInterval(t); clearTimeout(t); }); resendTimer=lockTimer=expiryTimer=sendTimer=null; }
  function startResend(){
    clearInterval(resendTimer); resendLeft = 30;
    if (STATIC) return;
    resendTimer = setInterval(function(){
      resendLeft--;
      if (resendLeft<=0){ clearInterval(resendTimer); }
      var el = ROOT.querySelector('.resend');
      if (el && !otpError){
        var sec = el.querySelector('.sec');
        if (sec) sec.textContent = 'Resend in 0:'+('0'+Math.max(0,resendLeft)).slice(-2);
        if (resendLeft<=0){ if(sec) sec.style.display='none'; var lk=el.querySelector('.link'); if(lk) lk.classList.add('on'); }
      }
    }, 1000);
  }
  function startExpiry(){
    clearTimeout(expiryTimer);
    if (STATIC) return;
    expiryTimer = setTimeout(function(){
      if (sheet==='otp' && otpStatus==='idle' && !otpError){ otpStatus='expired'; render(); }
    }, 45000);
  }
  function startLock(){
    clearInterval(lockTimer); lockLeft = 30;
    if (STATIC) return;
    lockTimer = setInterval(function(){
      lockLeft--;
      var el = ROOT.querySelector('.lockt'); if (el) el.textContent = '00:'+('0'+Math.max(0,lockLeft)).slice(-2);
      if (lockLeft<=0){ clearInterval(lockTimer); otpStatus='idle'; attempts=3; otpVal=['','','','']; otpError=''; render(); startResend(); startExpiry(); }
    }, 1000);
  }

  // ---- OTP send flow (depends on simulated network) ----
  function beginSend(){
    otpVal=['','','','']; otpError=''; attempts=3;
    if (net==='offline'){ otpStatus='sendfail'; render(); return; }
    otpStatus='sending'; render();
    if (STATIC) return;
    var delay = net==='slow' ? 2600 : 800;
    sendTimer = setTimeout(function(){
      if (sheet!=='otp') return;
      otpStatus='idle'; render(); startResend(); startExpiry();
    }, delay);
  }

  // ---- events ----
  function wire(){
    ROOT.querySelectorAll('[data-act]').forEach(function(el){ el.addEventListener('click', onAct); });
    ROOT.querySelectorAll('.om-otp__d').forEach(function(c){
      c.addEventListener('input', onOtpInput);
      c.addEventListener('keydown', onOtpKey);
      c.addEventListener('paste', onOtpPaste);
    });
    if (sheet==='otp' && !STATIC){
      var idx = otpVal.findIndex(function(v){return !v;});
      var first = ROOT.querySelector('.om-otp__d[data-otp="'+(idx<0?0:idx)+'"]') || ROOT.querySelector('.om-otp__d');
      if (first) setTimeout(function(){ first.focus(); }, 80);
    }
  }
  function onAct(e){
    var act = e.currentTarget.getAttribute('data-act');
    if (act==='toggle'){ var i=+e.currentTarget.getAttribute('data-i'); pkgs[i].selected=!pkgs[i].selected; render(); }
    else if (act==='selall'){ var canSel=pkgs.filter(function(p){return !p.verified;}); var all=canSel.every(function(p){return p.selected;}); canSel.forEach(function(p){p.selected=!all;}); render(); }
    else if (act==='openotp'){ if(selected().length){ sheet='otp'; beginSend(); } }
    else if (act==='retrysend'){ beginSend(); }
    else if (act==='resendnew'){ beginSend(); showToast('New OTP sent to '+CUSTOMER.phoneMask); }
    else if (act==='retrynet'){ net='online'; render(); showToast('Back online'); }
    else if (act==='closesheet'){ sheet=null; otpVal=['','','','']; otpError=''; otpStatus='idle'; clearAllTimers(); render(); }
    else if (act==='validate'){ validate(); }
    else if (act==='resend'){ if(resendLeft<=0 || otpError){ beginSend(); showToast('New OTP sent to '+CUSTOMER.phoneMask); } }
    else if (act==='deliver'){ showToast('Handing over parcels…'); }
    else if (act==='closesuccess'){ sheet=null; render(); }
    else if (act==='call'){ showToast('Calling '+CUSTOMER.name+'…'); }
    else if (act==='help'){ showToast('OTP is sent to the customer\u2019s registered number.'); }
    else if (act==='close'){ /* app close — no-op in proto */ }
  }
  function validate(){
    if (net==='offline'){ otpError='No connection — reconnect to verify.'; otpStatus='idle'; render(); return; }
    var code = otpVal.join('');
    if (code.replace(/\D/g,'').length<4){ otpError='Enter the 4-digit OTP to continue.'; otpStatus='idle'; render(); return; }
    otpError=''; otpStatus='verifying'; clearTimeout(expiryTimer); render();
    if (STATIC) return;
    var delay = net==='slow' ? 1900 : 1100;
    setTimeout(function(){
      if (code==='4819'){
        var sel = selected();
        lastVerifiedCount = sel.length;
        sel.forEach(function(p){ p.verified=true; p.selected=false; });
        sheet='success'; otpStatus='idle'; clearAllTimers(); render();
      } else {
        attempts--;
        if (attempts<=0){ otpStatus='locked'; render(); startLock(); }
        else { otpStatus='idle'; otpVal=['','','','']; otpError='Wrong OTP'; render(); }
      }
    }, delay);
  }
  function onOtpInput(e){
    var i=+e.target.getAttribute('data-otp');
    var v=e.target.value.replace(/[^0-9]/g,'').slice(-1);
    otpVal[i]=v; e.target.value=v; otpError='';
    e.target.classList.toggle('is-filled', !!v);
    e.target.parentNode.classList.remove('is-error');
    ROOT.querySelector('[data-act="validate"]').disabled = otpVal.indexOf('')>-1;
    if (v && i<3){ var nx=ROOT.querySelector('.om-otp__d[data-otp="'+(i+1)+'"]'); if(nx) nx.focus(); }
  }
  function onOtpKey(e){
    var i=+e.target.getAttribute('data-otp');
    if (e.key==='Backspace' && !otpVal[i] && i>0){ var pv=ROOT.querySelector('.om-otp__d[data-otp="'+(i-1)+'"]'); if(pv) pv.focus(); }
    if (e.key==='Enter') validate();
  }
  function onOtpPaste(e){
    e.preventDefault();
    var d=(e.clipboardData||window.clipboardData).getData('text').replace(/[^0-9]/g,'').slice(0,4).split('');
    for(var i=0;i<4;i++) otpVal[i]=d[i]||'';
    otpError=''; render();
    var last=ROOT.querySelector('.om-otp__d[data-otp="'+Math.min(d.length,3)+'"]'); if(last) last.focus();
  }

  // ---- boot ----
  applySeed();
  if (STATIC){ document.documentElement.classList.add('is-static'); }
  render();
  if (sheet==='otp' && otpStatus==='idle') startResend();

  // simulate the slow-connection load resolving into the list
  if (booting && !STATIC){
    setTimeout(function(){ booting=false; render(); }, 2400);
  }

  // ---- fit / scale ----
  function fit(){
    if (FILL){
      document.documentElement.style.setProperty('--scale', (window.innerWidth/390).toFixed(4));
      return;
    }
    // reserve room for the controls bar so the phone never sits under it
    var reserve = (STATIC || EMBED) ? 12 : 84;
    var s = Math.min(window.innerWidth/430, (window.innerHeight-reserve)/900, 1);
    document.documentElement.style.setProperty('--scale', s.toFixed(3));
  }
  window.addEventListener('resize', fit); fit();

  // ---- live controls (network simulator + reset) ----
  function syncNetUI(){
    document.querySelectorAll('#netsim [data-net]').forEach(function(b){
      b.classList.toggle('is-on', b.getAttribute('data-net')===net);
    });
  }
  document.addEventListener('click', function(e){
    var t = e.target.closest ? e.target.closest('[data-net],#resetBtn') : null;
    if (!t) return;
    if (t.id==='resetBtn'){
      net='online'; booting=false; pkgs=freshPkgs(); sheet=null; otpVal=['','','','']; otpError=''; otpStatus='idle'; attempts=3;
      clearAllTimers(); syncNetUI(); render(); return;
    }
    var mode = t.getAttribute('data-net');
    if (mode && mode!==net){
      net=mode;
      if (sheet){ sheet=null; clearAllTimers(); otpStatus='idle'; }
      syncNetUI(); render();
    }
  });
  syncNetUI();

  // ---- parent-frame controls (modal sends network + reset via postMessage) ----
  window.addEventListener('message', function(e){
    var d = e.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === 'otp-net' && ['online','slow','offline'].indexOf(d.net) > -1){
      net = d.net;
      if (sheet){ sheet=null; clearAllTimers(); otpStatus='idle'; }
      booting = (d.net === 'slow');
      syncNetUI(); render();
      if (booting && !STATIC){ setTimeout(function(){ booting=false; render(); }, 2000); }
    } else if (d.type === 'otp-reset'){
      net='online'; booting=false; pkgs=freshPkgs(); sheet=null; otpVal=['','','','']; otpError=''; otpStatus='idle'; attempts=3;
      clearAllTimers(); syncNetUI(); render();
    }
  });
})();
