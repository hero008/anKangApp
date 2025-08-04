import React,{Component} from 'react'
import{
    StyleSheet,
    ActivityIndicator
} from 'react-native'
import Modal from 'react-native-modalbox'
export default class loading extends Component{
    constructor(props){
        super(props)
    }
    render(){
        return(
            <Modal
                isOpen={true}
                swipeToClose={false}
                backdropPressToClose={false}
                style={styles.loading_modal}
                position={'center'}
                animationDuration={0}
            >
                <ActivityIndicator color="#999" style={{width: 20, height: 20,}}/>
            </Modal>
        )
    }
}
const styles = StyleSheet.create({
    loading_modal:{
        width: 100,
        height: 70,
        backgroundColor: "#fff",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 5,
    }
})