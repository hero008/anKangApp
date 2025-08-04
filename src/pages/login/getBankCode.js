import React, { Component } from 'react';
import { Image, ScrollView, StyleSheet, Text, View, TouchableOpacity, StatusBar, TextInput, FlatList, Linking } from 'react-native'
import Header from '../../component/header'
import Icon from 'react-native-vector-icons/Ionicons'
import Api from '../../api/api'
import util from '../../common/utils'
import Loading from '../../component/loading';
export default class getBankCode extends Component {
    constructor(props) {
        super()
        this.state = {
            code:"",
            isLoading:false
        }
    }

    componentDidMount(){
        this.getCode()
    }

    getCode(){
        Api.getBankCode().then(res=>{
            util.onToast(res.msg)
        })
    }

    async onSubmit(){
        let {code} = this.state
        if(!code){
            util.onToast("请输入短信验证码");return false;
        }
        await this.setState({isLoading:true})
        Api.checkCode({code}).then(res=>{
            this.setState({isLoading:false})
            util.onToast(res.msg)
            if(res.status==0){
                this.props.navigation.replace('bindBankState')
            }
        })
    }

    render() {
        return (
            <View style={{ flex: 1, backgroundColor: "#f2f2f2" }}>
                <StatusBar barStyle={'dark-content'} translucent={true} backgroundColor={"transparent"} />
                <Header navigation={this.props.navigation} initObj={{ title: '金康出行' }} />
                <View style={{paddingHorizontal:20,paddingVertical:50,flex:1}}>
                    <Text style={{fontSize:20,color:"#000",fontWeight:'bold'}}>请输入您的短信验证码</Text>
                    <View style={styles.input_view}>
                        <TextInput
                            placeholder='请输入短信验证码'
                            underlineColorAndroid={'transparent'}
                            style={styles.input_txt}
                            keyboardType="numeric"
                            onChangeText={(txt)=>this.setState({code:txt})}
                        />
                    </View>
                    <View style={{marginTop:15,alignItems:'flex-end'}}>
                        <TouchableOpacity onPress={()=>this.getCode()}>
                            <Text style={{color:"#009ad9"}}>收不到验证码？重新发送</Text>
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={{paddingHorizontal:20,paddingVertical:50}}>
                    <TouchableOpacity onPress={()=>this.onSubmit()} style={styles.submit_btn}>
                        <Text style={{fontSize:14,color:"#fff"}}>确认提交</Text>
                    </TouchableOpacity>
                </View>
                {this.state.isLoading&&<Loading/>}
            </View>
        )
    }
}
const styles = StyleSheet.create({
    input_view:{
        height:70,
        borderRadius:35,
        backgroundColor:"#fff",
        marginTop:20
    },
    input_txt:{
        flex:1,
        textAlign:'center',
        fontSize:20,
        color:"#000"
    },
    submit_btn:{
        height:50,
        borderRadius:25,
        backgroundColor:"#009ad9",
        alignItems:'center',
        justifyContent:'center'
    }
})
