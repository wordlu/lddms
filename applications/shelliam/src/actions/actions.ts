function emptyAction() { 
  console.warn("Current execute action is empty!");
}

class Actions {
  // 默认值为空 Action
  actions = {
      onGlobalStateChange: emptyAction,
      setGlobalState: emptyAction,
  };

  /**
   * 设置 actions
   */
  setActions(actions:any) {
    console.log(actions,'actions')
    this.actions = actions;
  }

  /**
   * 映射
   */
  onGlobalStateChange(...args:any) {
      return this.actions.onGlobalStateChange(...args);
  }

  /**
   * 映射
   */
  setGlobalState(...args:any) {
      return this.actions.setGlobalState(...args);
  }
}

const actions = new Actions();
export default actions;