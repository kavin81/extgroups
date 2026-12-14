<div align="center">

<img src="./assets/icon.png" width="128" height="128" alt="logo" />

# ExtGroups

Create, organize, and manage extension groups

![ExtGroups preview](./assets/preview.png)

</div>

## Table of Contents

- [Platform Support](#platform-support)
- [Installation](#installation)
- [Features](#features)
- [Commands](#commands)
- [License](#license)

## Platform Support

<!-- 
- icons: 
    ```md
    ![Tick](https://img.shields.io/badge/%20-brightgreen?logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNNSAxMmw0IDRMMTkgNiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48L3N2Zz4%3D)

    ![Cross](https://img.shields.io/badge/%20-red?logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNNiA2bDEyIDEyTTE4IDZMNiAxOCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48L3N2Zz4%3D) 
    ```
-->


| platform                                                                               | status |
| -------------------------------------------------------------------------------------- | ------ |
| windows                                                                                | ![Tick](https://img.shields.io/badge/%20-brightgreen?logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNNSAxMmw0IDRMMTkgNiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48L3N2Zz4%3D)     |
| linux                                                                                  | ![Tick](https://img.shields.io/badge/%20-brightgreen?logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNNSAxMmw0IDRMMTkgNiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48L3N2Zz4%3D)     |
| macOS                                                                                  | ![Tick](https://img.shields.io/badge/%20-brightgreen?logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNNSAxMmw0IDRMMTkgNiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48L3N2Zz4%3D)     |
| [WSL](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-wsl) | ![Tick](https://img.shields.io/badge/%20-brightgreen?logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDIwIj48cGF0aCBkPSJNNSAxMmw0IDRMMTkgNiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48L3N2Zz4%3D)     |
| [vscode.dev](vscode.dev)                                                               | ![Cross](https://img.shields.io/badge/%20-red?logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48cGF0aCBkPSJNNiA2bDEyIDEyTTE4IDZMNiAxOCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48L3N2Zz4%3D)

> `[automount]` must be enabled for WSL to work properly. See [here](https://learn.microsoft.com/en-us/windows/wsl/wsl-config) for more details.

## Installation

- [Marketplace →](https://marketplace.visualstudio.com/items?itemName=kavin81.extgroups)
- [Open VSX →](https://open-vsx.org/extension/kavin81/extgroups)

## Features

<!--
- icons:
    ```md
    ![Complete](https://img.shields.io/badge/complete-brightgreen)
    ![In Progress](https://img.shields.io/badge/in_progress-yellow)
    ![Pending](https://img.shields.io/badge/pending-red)
    ```
-->

| feature                                           | status                                                           |
| ------------------------------------------------- | ---------------------------------------------------------------- |
| create extension groups                           | ![Complete](https://img.shields.io/badge/complete-brightgreen) |
| edit extension groups                             | ![Complete](https://img.shields.io/badge/complete-brightgreen) |
| delete extension groups (w/o deleting extensions) | ![Complete](https://img.shields.io/badge/complete-brightgreen) |
| option to export/import extension groups          | ![In Progress](https://img.shields.io/badge/in_progress-yellow)        |
| configure via settings                            | ![Pending](https://img.shields.io/badge/pending-red)        |
| add support for vscode.dev                                   | ![Pending](https://img.shields.io/badge/pending-red)        |


## Commands

| command                       | description                        |
| ----------------------------- | ---------------------------------- |
| `ExtGroups: Create Group`     | Create a new extension group       |
| `ExtGroups: Edit Group`       | Edit an existing extension group   |
| `ExtGroups: Delete Group`     | Delete an existing extension group |
| `ExtGroups: Add Extension`    | Add an extension to a group        |
| `ExtGroups: Remove Extension` | Remove an extension from a group   |

## License

- This project is licensed under the Apache 2.0 License. See [LICENSE](./LICENSE) for details.
